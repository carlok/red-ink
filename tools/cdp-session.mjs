/**
 * Shared headless Chrome + static server for QA probes.
 */
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { CHROME } from "./chrome.mjs";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

const TYPES = {
  ".html": "text/html;charset=utf-8",
  ".js": "text/javascript;charset=utf-8",
  ".txt": "text/plain",
  ".md": "text/markdown",
  ".glb": "model/gltf-binary",
};

export function createStaticServer(root = ROOT) {
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    let rel = decodeURIComponent(url.pathname);
    if (rel === "/") rel = "/index.html";
    const path = normalize(join(root, rel));
    if (!path.startsWith(root)) {
      res.writeHead(403);
      res.end("no");
      return;
    }
    try {
      const body = readFileSync(path);
      res.writeHead(200, {
        "content-type": TYPES[extname(path)] || "application/octet-stream",
        "cache-control": "no-store",
      });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end("missing");
    }
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}

const EVAL_MS = 90000;

/* Installed before the page loads (and again after every reload) so a test script can wait for a condition with a bound and a name. */
const PAGE_HELPERS = `window.__until = async (fn, label, ms = 30000) => {
  const t = performance.now();
  while (!fn()) {
    if (performance.now() - t > ms) throw new Error("never reached: " + label);
    await new Promise((r) => requestAnimationFrame(r));
  }
};
/* A recorder on Web Audio connections, so a test can walk the graph the page built (node.__outs). Web Audio has no API to list a node's outputs. */
if (window.AudioNode) {
  const c = AudioNode.prototype.connect, d = AudioNode.prototype.disconnect;
  AudioNode.prototype.connect = function (to, ...a) { if (to instanceof AudioNode) (this.__outs || (this.__outs = [])).push(to); return c.call(this, to, ...a); };
  AudioNode.prototype.disconnect = function (to, ...a) { if (this.__outs) this.__outs = to instanceof AudioNode ? this.__outs.filter((n) => n !== to) : (typeof to === "number" ? this.__outs : []); return d.call(this, to, ...a); };
}`;

export class CDP {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    /** Page errors seen since the caller last emptied this list: uncaught exceptions, console.error, and the browser's own error log (a 404 on an asset lands here). */
    this.errors = [];
    ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      const p = msg.params;
      if (msg.method === "Runtime.exceptionThrown") {
        const d = p.exceptionDetails;
        this.errors.push(`exception: ${(d.exception?.description || d.text || "").split("\n")[0]}`);
      } else if (msg.method === "Runtime.consoleAPICalled" && (p.type === "error" || p.type === "assert")) {
        this.errors.push(`console.${p.type}: ${p.args.map((a) => a.value ?? a.description ?? "").join(" ").slice(0, 200)}`);
      } else if (msg.method === "Log.entryAdded" && p.entry.level === "error") {
        this.errors.push(`log: ${p.entry.text}${p.entry.url ? ` (${p.entry.url})` : ""}`.slice(0, 240));
      }
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      }
    });
  }

  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  /** ms bounds the whole call: a page script that waits for a state that never comes fails here, with its text, instead of hanging the run. */
  async eval(expression, awaitPromise = false, ms = EVAL_MS) {
    let timer;
    const late = new Promise((_, reject) => {
      timer = setTimeout(() => {
        const err = new Error(`eval timed out after ${ms / 1000} s: ${expression.replace(/\s+/g, " ").slice(0, 160)}`);
        err.timeout = true;
        reject(err);
      }, ms);
    });
    const out = await Promise.race([
      this.send("Runtime.evaluate", { expression, awaitPromise, returnByValue: true }),
      late,
    ]).finally(() => clearTimeout(timer));
    if (out.exceptionDetails) {
      const d = out.exceptionDetails.exception?.description;
      throw new Error(d || JSON.stringify(out.exceptionDetails));
    }
    return out.result.value;
  }
}

/**
 * @param {(cdp: CDP) => Promise<void>} fn
 * @param {{ file?: boolean, url?: string, args?: string[] }} [opts]  args: extra Chrome flags, e.g. --autoplay-policy=no-user-gesture-required
 */
export async function withPage(fn, opts = {}) {
  const server = opts.url ? null : await createStaticServer();
  const url = opts.url || `http://127.0.0.1:${server.address().port}/index.html`;
  const debugPort = 9800 + Math.floor(Math.random() * 120);
  const userData = mkdtempSync(join(ROOT, ".tmp-chrome-"));
  const chrome = spawn(
    CHROME,
    [
      "--headless=new",
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${userData}`,
      "--remote-allow-origins=*",
      "--no-first-run",
      "--disable-background-networking",
      "--hide-scrollbars",
      ...(process.env.CI ? ["--no-sandbox"] : []),   /* a CI runner is a throwaway VM, and Chrome for Testing cannot make its sandbox under Ubuntu's user-namespace limits */
      ...(opts.file ? ["--allow-file-access-from-files"] : []),
      ...(opts.args || []),
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "pipe"] },
  );
  let chromeErr = "", chromeExit = "";
  chrome.stderr.on("data", (d) => { chromeErr = (chromeErr + d).slice(-1500); });
  chrome.on("exit", (code, sig) => { chromeExit = ` (Chrome exited: ${code ?? sig})`; });
  let ws;
  try {
    let page = null;
    for (let i = 0; i < 200 && !page; i++) { /* up to 20 s: a cold CI runner can be slow to open the debugging port */
      try {
        const list = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
        page = list.find((t) => t.type === "page" && t.webSocketDebuggerUrl);
      } catch { /* boot */ }
      if (!page) await new Promise((r) => setTimeout(r, 100));
    }
    if (!page) throw new Error(`no Chrome page${chromeExit}${chromeErr ? ": " + chromeErr.trim().split("\n").slice(-6).join(" | ") : ""}`);
    ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.addEventListener("open", resolve);
      ws.addEventListener("error", reject);
    });
    const cdp = new CDP(ws);
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Log.enable");
    await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: PAGE_HELPERS });
    await cdp.send("Page.navigate", { url });
    await fn(cdp);
    ws.close();
  } finally {
    chrome.kill("SIGKILL");
    server?.close();
    try { rmSync(userData, { recursive: true, force: true, maxRetries: 5, retryDelay: 80 }); } catch { /* Chrome can still be writing its profile as it exits */ }
  }
}

export function fileIndexUrl() {
  return pathToFileURL(join(ROOT, "index.html")).href;
}

/** Waits for the game to boot. The page opens on a silent splash; unless keepSplash is true this presses Play, so a probe finds the title card (and audio) as before. */
export async function bootSublevel(cdp, ms = 15000, keepSplash = false) {
  await cdp.eval(
    `(async () => {
    const t = performance.now();
    while (!window.__sublevel) {
      if (performance.now() - t > ${ms}) throw new Error("boot timeout");
      await new Promise((r) => requestAnimationFrame(r));
    }
    ${keepSplash ? "" : "if (window.__sublevel.G.state === 'splash') window.__sublevel.play();"}
  })()`,
    true,
  );
}

export async function waitFight(cdp, bout, ms = 8000) {
  return cdp.eval(
    `(async () => {
    const S = window.__sublevel;
    document.getElementById("wrap").hidden = true;
    document.getElementById("tutor").hidden = true;
    S.startBout(${bout});
    const t = performance.now();
    while (S.G.state !== "fight" && performance.now() - t < ${ms}) {
      await new Promise((r) => requestAnimationFrame(r));
    }
    return { state: S.G.state, bout: S.G.bout };
  })()`,
    true,
  );
}
