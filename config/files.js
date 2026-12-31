// What is inside the File System. Folders have "items"; files have "text", "picture" (which sexy bug), "image" (a picture file; add tall: true for a tall window) or "app".
// Use "SECRET" as the text of the one file that matters. Its name and code come from answers.js.
window.FILES_TREE = [
  { name: "Applications", items: [{ name: "Buddy Chat", app: "chat" }, { name: "Minesweeper", app: "mines" }] },
  { name: "System", items: [
    { name: "AUTOEXEC.BAT", text: "@ECHO OFF\nPROMPT $P$G\nSET YEAR=99\nREM TODO: what happens after 99? ask Gary" },
    { name: "README.TXT", text: "Do not delete the System folder.\nDo not delete this file.\n\nGary (IT)" },
    { name: "Y2K_PLAN.TXT", text: "Y2K READINESS PLAN\n\n1. Hope" }] },
  { name: "Data", items: [
    { name: "Pictures", items: [{ name: "Sexy bug 1", picture: 0 }, { name: "Sexy bug 2", picture: 1 }, { name: "Sexy bug 3", picture: 2 }] },
    { name: "Main Frame", items: [{ name: "Main Frame (closed)", image: "images/mainframe-closed.svg" }, { name: "Main Frame (exploded)", image: "images/mainframe-exploded.svg", tall: true }] },
    { name: "Documents", items: [
      { name: "Annual Sales 1996", text: "ANNUAL SALES, 1996\n\nBooks sold ........ 41,204\nBooks digitized ... 0\nStaplers bought ... 12" },
      { name: "Annual Sales 1997", text: "ANNUAL SALES, 1997\n\nBooks sold ........ 38,911\nBooks digitized ... 260\nStaplers bought ... 340" },
      { name: "Annual Sales 1998", text: "ANNUAL SALES, 1998\n\nBooks sold ........ 9,650\nBooks digitized ... 18,300\nStaplers bought ... 6,012" },
      { name: "Cardboard Weekly Onboarding", text: "Welcome to Cardboard Weekly.\n\nChapter 1: Flat\nChapter 2: Folded\nChapter 3: Appendix on Corrugation" },
      { name: "Consolidated Gravel HR Manual", text: "SECTION 4: BREAKS\n\nEmployees may sit on the gravel.\nEmployees may not take the gravel." },
      { name: "Dunmore Drywall Procedures", text: "Step 1. Obtain drywall.\nStep 2. Confirm that it is dry.\nStep 3. Confirm that it is a wall." },
      { name: "SECRET", text: "SECRET" },
      { name: "Midwest Beige Paint Handbook", text: "Approved colors:\n\n- Beige\n- Light Beige\n- Beige (Matte)\n\nEggshell is under review." },
      { name: "National Lanyard Compliance", text: "The lanyard is worn around the neck.\n\nFor other uses, see Incident Reports 1 through 57." },
      { name: "Prescott Filing Cabinet Guide", text: "To open the drawer, pull.\nTo close the drawer, push.\n\nEnd of guide." },
      { name: "Regional Sump Pump Training", text: "Module 1: What Is a Sump?\nModule 2: What Is a Pump?\nModule 3: Bringing It All Together" },
      { name: "Tri-County Envelope Standards", text: "An envelope has two sides.\nWrite on the correct one." }] }] }
];
