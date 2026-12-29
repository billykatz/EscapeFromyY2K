// All times are in milliseconds (1000 = 1 second).
// Add ?speed=10 to a player address to run everything 10x faster while testing.
window.TIMING = {
  typewriterPerLetter: 22,     // speech bubble typing speed
  bubbleReadBase: 1800,        // how long the Bug's lines stay up...
  bubbleReadPerLetter: 45,     // ...plus this much per letter
  chatTypingBase: 1100,        // "is typing..." before a chat message...
  chatTypingPerLetter: 28,     // ...plus this much per letter
  chatTypingMax: 5000,
  chatGap: 900,                // pause between two chat messages

  bootTime: 2500,
  loginSuccess: 1800,
  cdLoading: 20000,            // the right CD
  cdLoadingWrong: 10000,       // a wrong CD
  cdStatusEvery: 280,          // how fast the loading messages flash by
  scanLine: 1500,              // each word in the malware scan
  asciiFace: 6500,             // smiley with X eyes
  angryFace: 3000,
  roflFace: 3500,
  glitch: 1600,
  transform: 1600,             // stapler turns into the bug
  bugIntoFolder: 1500,
  disconnect: 2500,
  noteBeforeBug: 3500,         // T9 file is open before the Bug notices
  picturesAfter: 15000,        // Hunter's "back on track" message after the last new picture
  popupEvery: 350,             // until the screen is full...
  popupEveryLater: 1200,       // ...then this, forever
  popupsBeforeHunter: 10000,   // the popups get this long before Hunter says anything
  popupMaxOnScreen: 45,        // keeps slower computers alive
  popupsPerClose: 2,           // new popups for each one closed
  bombDrop: 1800,
  explosion: 1800,
  finaleFrame: 80,             // speed of the mantis animation

  clockStart: "December 31, 1999 23:00:00",  // ticks in real time from the first key typed at login
  clockStop: "December 31, 1999 23:59:59"    // waits here until the finale
};
