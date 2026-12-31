// Every line of text. {color}, {team}, {phrase}, {mantis} and {turn} are filled in per team.
window.SCRIPT = {
  company: "Olly & Porter Press",
  short: "OPP",
  playerName: "Exterminators",   // chat name until the runner enters a team name
  // serial: the 2 characters on that team's wavelength regulator. While it is "", the hunter accepts any 2 characters.
  // turn: how far he tells them to rotate it.
  teams: {
    1: { yell: "I'M A CHUNKY MONKEY FROM FUNKY TOWN", mantis: "Praying Mantis, hear our prayers, we need you!", serial: "", turn: "60 degrees" },
    2: { yell: "AFGHANISTAN BANANASTAND", mantis: "I pray, you pray, we all pray for the Mantis", serial: "", turn: "90 degrees" },
    3: { yell: "BILLY OR BAILEY OR BAILEY OR BILLY", mantis: "Eat the buggy for yummy yummy in my tummy", serial: "", turn: "180 degrees" },
    4: { yell: "SHE SELLS SEASHELLS FROM THE SEA SHORE", mantis: "Go go praying mantis (then the guitar riff, like Power Rangers)", serial: "", turn: "-90 degrees" }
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
  // Hints the players ask for. {n} is the hint number, {min} is the minutes it costs. The hints themselves are in "hints" below.
  hint: {
    ask: "Can I have a hint?", askMore: "Can I have another hint?",   // Mr. Staples
    button: "Hint {n} of 3 (+{n} min)",                               // l337BugHun73r
    title: "Need a hint?",
    rules: ["Each puzzle has three hints.", "The 1st hint adds 1 minute to your final score.", "The 2nd hint adds 2 minutes.", "The 3rd hint adds 3 minutes."],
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
      "**Sigh** its ok, it isnt too late to stop it but ill need your help",
      "You'll need to air gap your computer by disconnecting from the world wide web",
      { options: ["What's an air gap?"] },
      "Air gap means to contain the bug to your computer only.",
      { options: ["Ahhh ok?", "Ok how?"] },
      "Well you need to find the internal networking chip, it should be by the mainframe computer.",
      { options: ["What does it look like?"] },
      "It should be a brown panel with a bunch of red wires on it",
      { options: ["ok we got it."] },
      "You need to tell me the order of your registers so I can reverse engineer their memory address",
      "On the circuit board you will find the numbers 1, 2, 3, and 4. And the letters A, B, C, and D. Without touching the wires tell me which letters go with 1, 2, 3, 4 by typing them in the respective order into this chat.",
      "Do it quickly! The bug is trying to escape."
    ],
    registersWrong: ["... I'm still able to get a ping from the outside network, those weren't the right combinations. Try again."],
    confused: ["im not sure what that means"],   // they typed something that is not an answer
    shock: ["I told you not to touch the wires- careful you might blow the whole circuit if you do that again."],
    registersRight: ["excellent, the addresses are now self referential which means you can still access the OPP intranet but your machine is air gapped. Great job!"],
    escaped: ["This bug has a serious complex.", "But great job", "it looks like it escaped into the File System go after it!"],
    denied: ["Ah crap. You'll need to find the password. Knowing OPP it is probably written down somewhere in their physical files. Find all the {color} folders."],
    unlocked: ["grats! Ok now go in there and find something that can help us destroy this bug!",
      "Look for breadcrumbs that it left- usually bugs leave their fingerprints everywhere"],
    pictures: ["umm wtf is that??", "Are you looking at bug porn?", "What kind of exterminators are you?"],   // one for each new picture they open
    picturesAfter: ["can we get back on track here?"],                                                       // 5 seconds after the last one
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
    louder: ["One more time. EVEN LOUDER!!!!"],
    mantis: ["Wow maybe the CEO was smart for getting ACTUAL exterminators!",
      "You'll need to unleash the ultimate bug killing bug, the praying mantis.",
      "That file the bug didn't want you to see is still open. Start there",
      "tell me when you decode that cipher!!!"],
    decoded: "we decoded it",
    regulator: ["ok once you locate the wavelength regulator", "tell me the 2 character serial number", "and I can tell you how to configure it", "so we can encode the praying mantis program correctly"],
    serialWrong: ["hmm that doesnt look right. I need the 2 character serial number on the wavelength regulator"],
    serialRight: ["perfect, thats the one", "rotate the wavelength regulator {turn}", "go do it at the main frame!"],
    waiting: ["omg it worked, the mantis heard you!!", "hang tight till the other teams are ready!"],
    // Questions they can ask while they wait
    afterMantis: [
      { say: "So who are you?", reply: ["Oh im a bug hunter, kinda like you all, but I hunt digital bugs"] },
      { say: "What is the praying mantis?", reply: ["oh it is a program to fight against trojan horse bugs. It is also a kick ass insect. We need both right now"] },
      { say: "How did we do?", reply: ["You did great! You finished in {time}, used {clues}, and spent this much time in each section:\n\n{sections}\n\nHint penalty: +{penalty}\nFinal score: {score}"] }
    ]
  },
  // Names used in the "How did we do?" list, by step
  sections: { 1: "Logging in", 2: "Finding the right CD", 3: "Scan and the CEO", 4: "Registers", 5: "File System password", 6: "Searching the files", 7: "Pop ups", 8: "Secret message and mantis" },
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

  // Hints by step, easiest first. Players can ask for the ones in steps 2, 4, 5, 6 and 8 (three each).
  // The runner page has buttons for all of them. "from" is hunter, ceo, bug or staples. {first} is the letter that goes with 1.
  hints: {
    1: [{ from: "staples", text: "Psst! That little eye button shows what you are really typing." },
        { from: "staples", text: "It looks like the keys have moved over. Which key makes the letter you want?" }],
    2: [{ from: "staples", text: "Make sure the CDs are in the correct order." },
        { from: "staples", text: "Try arranging them in a 4 by 4 square, in ascending order." },
        { from: "staples", text: "Rotate the CDs to reveal the hidden number, then choose that CD." }],
    4: [{ from: "hunter", text: "follow each wire with your eyes from the number to its letter. NO TOUCHING" },
        { from: "hunter", text: "just type 4 letters, starting with whatever 1 goes to" },
        { from: "hunter", text: "ok ill get you started. 1 goes to {first}. now find the other three" }],
    5: [{ from: "hunter", text: "the folders need to be organized somehow to spell the password" },
        { from: "hunter", text: "you can organize by date or name and sort by A <-> Z or Old <-> Recent" },
        { from: "hunter", text: "try ordering them Recent -> Old" }],
    6: [{ from: "hunter", text: "the bug will leave breadcrumbs that dont look like other files" },
        { from: "hunter", text: "check Documents. one of those names is not like the others" },
        { from: "hunter", text: "its in Data > Documents and its name is all numbers. open it!" }],
    8: [{ from: "hunter", text: "bugs speak multiple languages- we may need to translate what it says" },
        { from: "hunter", text: "that file has an encrypted message, you may need an old phone to translate it" },
        { from: "hunter", text: "IN the mainframe computer?? didnt you find a screwdriver" }]
  },

  // What the runner reads or does at each step. Shown only on the runner page.
  runner: {
    call: ["Hello? Yes, Hi this is Madison Porter from Olly and Porter Press. We are a publishing press and we are digitizing all training materials for companies across the US.",
      "Apparently there is some big bug in our warehouse or data warehouse- something like that. I don't exactly know but I know how to find good talent and I know you are great exterminators.",
      "Do me a favor and come to our office ASAP to dispatch this bug. We have a big shipment going out in the New Year and I can't have this infestation delaying it."],
    1: "They have the envelope. The password is right but the keyboard types the wrong letters.",
    2: "Wait for them to put a CD in the computer, then press Right CD or Wrong CD. Their CD is {cd}.",
    3: "Plays by itself. They double-click the CD, then answer the CEO.",
    4: "They click through the hunter's questions and find the networking chip by the mainframe computer. Then they type the register order into chat: {registers}. Press Shock if they touch the wires.",
    5: "They double-click File System, then sort the {color} folders newest to oldest.",
    6: "They need to open 36685665 in Documents.",
    7: "Pop ups flood the screen, then the hunter speaks up about 10 seconds later. They press How? (or get told that closing windows won't work), click through the replies, then yell: \"{phrase}\". Press Again, then Louder, then Popups cleared.",
    8: "They decode the T9 message and press \"we decoded it\". They find the map in the main frame, then type the wavelength regulator's serial number into chat: {serial}. The hunter tells them to rotate it {turn}, and they do that at the main frame. Their phrase: \"{mantis}\". Press Mantis summoned when they say it.",
    9: "Done. They can ask the hunter questions and see their score while they wait. Start the finale when all four teams are here.",
    10: "Finale is playing. Happy New Year!"
  }
};
