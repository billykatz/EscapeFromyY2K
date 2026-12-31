// Every line of text. {color}, {team}, {phrase} and {code} are filled in per team.
window.SCRIPT = {
  company: "Olly & Porter Press",
  short: "OPP",
  playerName: "Exterminators",   // chat name until the runner enters a team name
  // code: the voice authorization code in the box. The middle letter is written, the outer two are in lemon juice and show up with heat.
  teams: {
    1: { yell: "I'M A CHUNKY MONKEY FROM FUNKY TOWN", code: "KIP" },
    2: { yell: "AFGHANISTAN BANANASTAND", code: "FJR" },
    3: { yell: "BILLY OR BAILEY OR BAILEY OR BILLY", code: "CNI" },
    4: { yell: "SHE SELLS SEASHELLS FROM THE SEA SHORE", code: "ZLH" }
  },
  login: {
    title: "OPP Data Warehouse", user: "exterminator{team}",   // or the team name, once the runner enters one
    wrong: "Incorrect password. Please check what you typed.", right: "Welcome. Loading your desktop..."
  },
  staples: {
    hello: ["Hey, I'm Mr. Staples. Welcome to the Olly & Porter Press! I'm here to help you get started."],
    options: [
      { id: "bug", label: "Ask about the bug", lines: [
        "The Y2K bug is a software bug that was introduced into our systems when an employee opened up an email with a trojan horse executable disguised as a list of funny jokes to tell at a NYE party.",
        "The jokes were funny but since then the bug has been wreaking havoc on our systems. Our clients report that their training materials have been hacked and all images replaced with pictures of bugs.",
        "You need to start with the diagnosis software contained on one of the CDs that was also sent to you. It takes a few minutes to load each CD on our state-of-the-art machines so make sure you choose the correct one the first time."] },
      { id: "company", label: "Ask about the company", lines: [
        "OPP aims to revolutionize the book industry by transforming physical books into digital copies in a process known as 'digitizing'.",
        "Many Fortune 500 companies have ditched their physical training manuals in favor of digitized copies and OPP acted as the catalyst in that process."] }
    ],
    menu: "What would you like to know?",
    cdMenu: "Did you find the right CD yet to diagnose the issue?",   // after they ask about the bug
    whichCD: "Which CD?",                                            // repeats the last line about the bug
    cdRight: "Great job, that looks like the correct CD. Now double-click it to run the software.",
    cdWrong: "Oof, that is not the correct CD. Try again and make it fast."
  },
  // Hints the players ask for. {n} is the hint number, {min} is the minutes it costs, from "minutes". {total} is how many hints the puzzle has. The hints themselves are in "hints" below.
  hint: {
    minutes: { 2: [1, 2], 3: [1, 1, 2] },   // for puzzles with 2 hints, and with 3
    // What the team says when they ask. Each hint uses the next one, then it starts over
    ask: ["Can I have a hint?", "Umm, a little help here?", "Ok we're stumped", "HELP!! We're stuck", "Got any clues for us?", "Pretty please, a hint?",
      "Is there a cheat code for this?", "hint plz", "We should have brought Gary from IT"],
    button: "Hint {n} of {total} (+{cost} min)",                               // l337BugHun73r
    title: "Need a hint?",
    rules: "This puzzle has {total} hints.", rule: "Hint {n} adds {min} to your final score.",
    sure: "Do you really want hint {n}? It will add {min} to your final score.",
    yes: "Yes, give me the hint", no: "No, never mind", label: "Hint {n}:"
  },
  cd: { title: "Reading Disc", reading: "Reading disc in drive D:",
    status: ["Spinning up drive...", "Looking for disc...", "Disc found", "Wiping off fingerprints...", "Reading table of contents...", "Checking disc label...", "Loading CDROM.SYS", "Loading MSCDEX.EXE",
      "Allocating 640K...", "640K ought to be enough", "Checking for scratches...", "Scratches found: 14", "Buffering...", "Buffering the buffer...", "Reading sector 0x00F1", "Reading sector 0x01A7", "Reading sector 0x02C4",
      "Skipping bad sector", "Unskipping bad sector", "Verifying checksum...", "Decompressing files...", "Recompressing files...", "Installing fonts...", "Uninstalling fonts...", "Consulting README.TXT", "Ignoring README.TXT",
      "Dusting laser lens...", "Aligning laser...", "Estimating time remaining...", "Time remaining: 4 days", "Time remaining: 6 seconds", "Defragmenting...", "Refragmenting...", "Asking Gary from IT...", "Gary is at lunch",
      "Counting staples...", "Checking for year 2000 readiness...", "Skipping year 2000 readiness", "Copying files...", "Reading sector 0x7E57", "Warming up the turbo button...", "Almost there...", "Still almost there..."],
    icon: "DIAGNOSE.EXE" },
  scan: {
    title: "Malware Detection 2.0",
    good: ["Loading", "Initializing", "Running", "Running", "Running"],
    evil: ["Maniacally Laughing", "Goading", "Bloating", "Gloating"],
    cancel: "Cancel"   // does nothing
  },
  bugReveal: [
    "Muahahaha, thanks for that you suckers. I needed one more company computer to be infected and you just did it for me.",
    "Now I can carry out my plan to infect all digitized training material with instructions that will give me access to their systems.",
    "Muahaha, before long my offspring will rule this planet!!!!"
  ],
  ceo: {
    name: "MadisonP_OPP_CEO",
    hello: ["Hey, can you give me a status report? Have you killed the bug yet?"],
    options: [
      { say: "Ummm, we don't know what we are doing", reply: ["I was told you were the best exterminators in town and there is no time to get anyone else. Get it done by midnight!"] },
      { say: "Ummm, great, we just encountered the bug for the first time", reply: ["Good I knew I could count on you. Keep it up."] }
    ]
  },
  hunter: {
    name: "l337BugHun73r",
    // { options: [...] } pauses the chat until the team clicks one of the replies
    registers: [
      "Hey, my system just picked up the Y2K bug on your computer...",
      "I'm a hacker that has been trying to track down this bug for months",
      "**sigh**", "(-_-)",
      "its ok, it isnt too late to stop it but ill need your help",
      "You'll need to air gap your computer by disconnecting from the world wide web",
      { options: ["What's an air gap?"] },
      "Air gap means to contain the bug to your computer only.",
      { options: ["Ahhh ok?", "Ok how?"] },
      "Well you need to find the internal networking chip, it should be by the mainframe computer.",
      { options: ["What does it look like?"] },
      "It should be a brown panel with a bunch of {color} wires on it",
      { options: ["ok we got it."] },
      "You need to tell me the order of your registers so I can reverse engineer their memory address",
      "On the circuit board you will find the numbers 1, 2, 3, and 4. And the letters A, B, C, and D. Without touching the wires tell me which letters go with 1, 2, 3, 4 by typing them in the respective order into this chat.",
      "Do it quickly! The bug is trying to escape.", ":-O"
    ],
    registersWrong: ["... I'm still able to get a ping from the outside network, those weren't the right combinations. Try again.", ":-("],
    confused: ["im not sure what that means"],   // they typed something that is not an answer
    shock: ["I told you not to touch the wires- careful you might blow the whole circuit if you do that again.", ">:-("],
    registersRight: ["excellent, the addresses are now self referential", "that means you can still access the OPP intranet", "but your machine is air gapped. Great job!", ":D"],
    escaped: ["This bug has a serious complex", "(o_O)", "it looks like it escaped into the File System go after it!"],
    denied: ["Ah crap.", "You'll need to find the password.", "Knowing OPP it is probably written down somewhere in their physical files. Find all 12 {color} folders."],
    unlocked: ["nice!", "\\o/", "Ok now go in there and find something that can help us destroy this bug!",
      "Look for breadcrumbs that it left- usually bugs leave their fingerprints everywhere"],
    pictures: [["umm wtf is that??", "O_o"], ["Are you looking at bug porn?"], ["What kind of exterminators are you?"]],   // one for each new picture they open
    picturesAfter: ["can we get back on track here?", "(-_-)"],                                                       // 5 seconds after the last one
    popups: ["Quick you need to clear all those pop ups"],
    popupsHow: "How?",
    popupsAsked: [      // they pressed "How?"
      "Ummm try closing them? Or moving them?",
      { options: ["Its not working"] },
      "Ahhh, well then we need to invoke the verbal fail safe code"
    ],
    popupsIgnored: [    // they kept closing and moving windows instead
      "Closing them and moving them won't work",
      "We need to invoke the verbal fail safe code"
    ],
    popupsCode: [       // both ways end here
      { options: ["What is that?"] },
      "Everyone on your team needs to say the code loud and proud",
      "Say \"{phrase}\""
    ],
    again: ["Again, everyone with gusto!"],
    louder: ["One more time. EVEN LOUDER!!!!", "\\m/ (>_<) \\m/"],
    mantis: ["Wow maybe the CEO was smart for getting ACTUAL exterminators!",
      "You'll need to unleash the ultimate bug-killing program, praying-mantis.exe.",
      "That file the bug didn't want you to see is still open. Start there",
      "tell me when you decode that cipher!!!"],
    decoded: "we decoded it",
    regulator: ["ok now you need to locate the wavelength regulator", 
      "its a computer crystal tube. we need it to configure the mainframe properly",
      "without it we cant run praying-mantis.exe", "tell me when you find it"],
    found: "we found it!!",
    place: ["perfect! now place it in the main frame computer", "so we can encode the praying mantis program correctly",
      "then say the voice authorization code out loud to unleash the mantis!"],
    waiting: ["omg it worked!!", "\\o/", "the mantis program is running!!", "hang tight till the other teams are ready!"],
    // Questions they can ask while they wait
    afterMantis: [
      { say: "So who are you?", reply: ["Oh im a bug hunter, kinda like you all, but I hunt digital bugs"] },
      { say: "What is the praying mantis?", reply: ["oh it is a program to fight against trojan horse bugs. It is also a kick ass insect. We need both right now", "B-)"] },
      { say: "How did we do?", reply: ["You did great! You finished in {time}, used {clues}, and spent this much time in each section:\n\n{sections}\n\nMinesweeper wins: {mines}\nHint penalty: +{penalty}\nFinal score: {score}"] }
    ]
  },
  // The program that runs once they say the voice authorization code. Each line is [what it is doing, how it went]
  mantisProgram: {
    title: "praying-mantis.exe", prompt: "C:\\OPP> praying-mantis.exe",
    lines: [["PRAYING MANTIS v2000", ""], ["Checking voice authorization", "{code} ACCEPTED"], ["Checking wavelength regulator", "OK"], ["Unfolding wings", "OK"], ["Sharpening claws", "OK"],
      ["Swiveling head 180 degrees", "OK"], ["Praying", "AMEN"], ["Scanning for bugs", "1 COCKROACH FOUND"], ["Appetite", "100%"]],
    launch: "*** TARGET LOCKED. RELEASING MANTIS ***",
    // One of these every few seconds while they wait for the other teams
    status: ["Chasing bug...", "Bug hid under the Recycle Bin. Flushing it out...", "Bug speed: 4 mph. Mantis speed: 5 mph", "Snack break...", "Resuming chase...", "Bug is begging for mercy. Mercy not installed", "Checking behind the fridge...",
      "Mantis is praying again. Please wait...", "Bug morale: LOW", "Waiting for the other mantises..."]
  },
  // Names used in the "How did we do?" list, by step
  sections: { 1: "Logging in", 2: "Finding the right CD", 3: "Scan and the CEO", 4: "Registers", 5: "File System password", 6: "Searching the files", 7: "Pop ups", 8: "Secret message and mantis" },
  // The antenna and satellite test, after they type a register order. The right order cuts the computer off, the wrong one leaves it online.
  connection: {
    title: "Internet Connection Test", status: ["Raising antenna...", "Looking for satellite...", "Sending ping...", "Waiting for reply..."],
    right: ["CONNECTION FAILED", "Air gap complete. The bug can't get out!"], wrong: ["CONNECTION SUCCESSFUL", "No air gap. The bug can still get out!"]
  },
  disconnected: { title: "Dial-Up Networking", text: "Connection to the Internet has been lost. Intranet: OK" },
  bugNoInternet: [
    "ROFL!! You think no internet is your ally? But you merely adopted to no internet. I was born in it, molded by it.",
    "I didn't see the internet until I was already a bug. By then, it was nothing to me but blinding!",
    "The shadows betray you because they belong to me!"
  ],
  denied: { title: "Access Denied", text: "This File System is protected. Enter password:" },
  minesWon: { title: "Congratulations!", text: "Congratulations, you won! But its called mine sweeper, not bug sweeper. Nothing to find here." },
  wrongBox: ["Ummm wrong box?"],   // they typed the File System password into a chat
  bugDenied: ["nah nah nah, you didnt say the magic word. Later dweebs!"],
  bugWrong: ["nuh uh uh, you didnt say the magic word! nuh uh uh, you didnt say the magic word! nuh uh uh, you didnt say the magic word!"],
  bugDecoy: ["Ooooh, SO close. Right letters, wrong order. Alphabetical is for librarians, dweebs!"],
  bugFile: ["No, don't look at that! Seriously, screw you!!", "Ughh, you humans are so tedious, speaking of tediousness!"],
  bugPopups: ["Haha, good luck, you'll never be able to finish in time, especially not with these sexy images to distract you"],
  popupTitles: ["HOT BUGS IN YOUR AREA!!!", "You are the 1,000,000th visitor!", "6 legs... and she's SINGLE", "FREE EXOSKELETON PICS", "Congratulations! Click here!", "XXXoskeleton.com", "Lonely moths near your porch light"],
  bugCockroach: [
    "Damn you exterminators. You will never kill me, I am not just any old bug, I AM A COCKROACH",
    "I CAN WITHSTAND NUCLEAR WINTER",
    "YOU WILL BOW BEFORE ME AND MY BRETHREN ONCE WE RISE UP"
  ],
  bugMantis: ["Damn you", "You just HAD to get in my way", "You think a pesky little PRAYING MANTIS can stop me"],   // after they summon the mantis
  finale: { end: ["THE Y2K BUG", "IS DEAD!", "HAPPY NEW", "YEAR 2000"], crunch: "CRUNCH!", burp: "*burp*", replay: "Replay animation" },

  // Hints by step, easiest first. Players can ask for the ones in steps 2, 4, 5, 6 and 8 (two or three each).
  // 8 is the T9 message, until they say they decoded it. "8b" is the authorization code, once they have found and placed the regulator.
  // The runner page has buttons for all of them. "from" is hunter, ceo, bug or staples. {first} is the letter that goes with 1, {second} with 2.
  hints: {
    1: [{ from: "staples", text: "Psst! That little eye button shows what you are really typing." },
        { from: "staples", text: "It looks like the keys have moved over. Which key makes the letter you want?" }],
    2: [{ from: "staples", text: "Make sure the CDs are in the correct order." },
        { from: "staples", text: "Try arranging them in a 4 by 4 square, in ascending order." },
        { from: "staples", text: "Rotate the CDs to reveal the hidden number, then choose that CD." }],
    4: [{ from: "hunter", text: "ok ill get you started. 1 goes to {first}" },
        { from: "hunter", text: "heres another one. 2 goes to {second}" }],
    5: [{ from: "hunter", text: "you can organize by date or name and sort by A <-> Z or Old <-> Recent" },
        { from: "hunter", text: "try ordering them Recent -> Old" }],
    6: [{ from: "hunter", text: "the bug will leave breadcrumbs that dont look like other files" },
        { from: "hunter", text: "check Documents. one of those names is not like the others" },
        { from: "hunter", text: "its in Data > Documents and its name is all numbers. open it!" }],
    8: [{ from: "hunter", text: "bugs speak multiple languages- we may need to translate what it says" },
        { from: "hunter", text: "that file has an encrypted message, you may need an old phone to translate it" },
        { from: "hunter", text: "IN the mainframe computer?? didnt you find a screwdriver" }],
    "8b": [{ from: "hunter", text: "did you find the authorization code? it should be 3 letters" },
        { from: "hunter", text: "why was the auth code paper burnt? maybe you need to heat it up again?" },
        { from: "hunter", text: "heat up the paper to reveal the full authorization code" }]
  },

  // What the runner reads or does at each step. Shown only on the runner page.
  runner: {
    results: "{sections}\n\nTime: {time}\nHints: {clues} (+{penalty})\nMinesweeper wins: {mines}\nFinal score: {score}",   // shown when a team finishes
    call: ["Hello? Yes, Hi this is Madison Porter from Olly and Porter Press. We are a publishing press and we are digitizing all training materials for companies across the US.",
      "Apparently there is some big bug in our warehouse or data warehouse- something like that. I don't exactly. And I can't be bothered to find out, im on my way to a New Years Eve party to welcome the millennium.",
      "Everything is talking about this bug so how lucky am I that four of the best exterminator teams were available with such late notice",
      "Do me a favor and come to our office ASAP to dispatch this bug. We have a big shipment going out in the New Year and I can't have this infestation delaying it.",
      "Okay, ciao for now"],
    1: "They have the envelope. The password is right but the keyboard types the wrong letters.",
    2: "Wait for them to put a CD in the computer, then press Right CD or Wrong CD. Their CD is {cd}.",
    3: "Plays by itself. They double-click the CD, then answer the CEO.",
    4: "They click through the hunter's questions and find the networking chip by the mainframe computer. Then they type the register order into chat: {registers}. The right order makes the connection test fail, which is what they want. Press Shock if they touch the wires.",
    5: "They double-click File System, then sort the 12 {color} folders newest to oldest.",
    6: "They need to open 36685665 in Documents.",
    7: "Pop ups flood the screen, then the hunter speaks up about 10 seconds later. They press How? (or get told that closing windows won't work), click through the replies, then yell: \"{phrase}\". Press Again, then Louder, then Popups cleared.",
    8: "They decode the T9 message and press \"we decoded it\". They find the map in the main frame, find the wavelength regulator and press \"we found it\". The hunter tells them to place it in the main frame computer. The box also has their voice authorization code, {code}: the middle letter is written, the other two are in lemon juice and show up with heat. Press Mantis summoned when they say it.",
    9: "praying-mantis.exe runs, then they are done. They can ask the hunter questions and see their score while they wait. Start the finale when all four teams are here.",
    10: "Finale is playing. Happy New Year!"
  }
};
