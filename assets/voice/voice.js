/* Your own voice lines, if you add them. Leave this empty to use the browser's male voice (and the built-in robot voice as the last fallback).
   To use recordings, put short files here and list them, for example:
   window.SUBLEVEL_VOICE={fight:'assets/voice/fight.mp3',ko:'assets/voice/ko.mp3',win:'assets/voice/win.mp3',lose:'assets/voice/lose.mp3',perfect:'assets/voice/perfect.mp3'};
   For variety, a word can name a list of takes, or extra numbered names join its list; one of them is picked each time, never the same twice running:
   window.SUBLEVEL_VOICE={fight:['assets/voice/fight.mp3','assets/voice/fight-b.mp3'],fight3:'assets/voice/fight-c.mp3'};
   MP3 plays in every current browser. A file the browser says it cannot play (Ogg in some Safari versions, for one) is skipped, and that word
   falls back to the browser voice. A word with no entry falls back to the browser voice. See README.txt. */
window.SUBLEVEL_VOICE={};
