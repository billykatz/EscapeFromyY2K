# Builds config/answers.js: folder order, register answers, codes. Rerun after changing names or phrases.
import json, random, datetime, os
# Folders are dealt out with a "!" at each end, then the "!" ones are dropped. This keeps the 12 others the same as on the printed props.
PW, DECOY = "!oppisthebest!", "!thebestisopp!"
TEAMS = [
 ("Red","#c62828","BDAC",["Accounts Payable Basics","Binder Clip Procurement","Carpet Tile Standards","Desk Lamp Safety","Envelope Sizing Guide","Fax Cover Sheets","Grommet Inspection","Hallway Signage Policy","Invoice Numbering","Junk Mail Retention","Key Card Etiquette","Lanyard Compliance","Memo Formatting","Notary Scheduling"]),
 ("Blue","#1565c0","CADB",["Aisle Width Regulations","Boiler Room Checklists","Coaster Usage Policy","Dehumidifier Settings","Elevator Small Talk","Filing Cabinet Repair","Gravel Grading","Hole Punch Training","Index Card Theory","Janitorial Forms","Kiosk Maintenance","Ladder Awareness","Mop Bucket Inventory","Nametag Placement"]),
 ("Green","#2e7d32","CDBA",["Adhesive Tape Overview","Break Room Bylaws","Cubicle Wall Heights","Doorstop Selection","Escrow Terminology","Forklift Parking","Gutter Measurements","Hinge Lubrication","Ink Cartridge Logs","Jargon Glossary","Keyboard Dusting","Letterhead Approval","Mailroom Procedures","Napkin Forecasting"]),
 ("Yellow","#f9a825","DCAB",["Asphalt Curing Times","Beige Paint Samples","Chair Adjustment","Drywall Fundamentals","Extension Cord Rules","Form 27B Instructions","Glue Stick Audits","Humidity Reporting","Insurance Riders","Jar Lid Tolerances","Kerning for Managers","Lightbulb Requests","Meeting Room Booking","Nozzle Classification"]),
]
MSG = "Screw them. They can't find the file. It is IN the mainframe computer!"
KEYS = {"2":"abc","3":"def","4":"ghi","5":"jkl","6":"mno","7":"pqrs","8":"tuv","9":"wxyz"}
TAP = {c:k*(i+1) for k,s in KEYS.items() for i,c in enumerate(s)}
ROWS = ["1234567890","qwertyuiop","asdfghjkl","zxcvbnm"]
# Which way the characters on each row slide. "left": every key types what is printed on the key to its right.
# "right": every key types what is printed on the key to its left. Row ends wrap around.
SHIFT = ["left","right","left","right"]
def press(ch):   # the key a player must press to get ch
    for r, way in zip(ROWS, SHIFT):
        if ch.lower() in r:
            k = r[(r.index(ch.lower()) + (-1 if way == "left" else 1)) % len(r)]
            return k.upper() if ch.isupper() else k
    return ch
rnd = random.Random(1999)
CDS = [12, 13, 14, 16]   # teams 1 to 4
teams = []
for n,(color,hexv,reg,names) in enumerate(TEAMS,1):
    assert names == sorted(names) and len(names) == 14
    slots = {}
    for j,c in enumerate(DECOY): slots.setdefault(c,[]).append(j)
    for v in slots.values(): rnd.shuffle(v)
    span = (datetime.date(1999,12,17)-datetime.date(1997,2,3)).days
    days = sorted(rnd.sample(range(0,span,9),14), reverse=True)
    folders = []
    for i,c in enumerate(PW):
        d = datetime.date(1997,2,3)+datetime.timedelta(days=days[i])
        folders.append({"name":names[slots[c].pop()],"created":d.isoformat(),"label":f"{d:%b} {d.day}, {d.year}","letter":c})
    by = lambda k,r=False: "".join(f["letter"] for f in sorted(folders,key=lambda f:f[k],reverse=r))
    assert by("created",True)==PW and by("name")==DECOY and len({f["created"] for f in folders})==14
    teams.append({"team":n,"color":color,"hex":hexv,"registers":reg,"correctCD":CDS[n-1],"folders":[f for f in folders if f["letter"] != "!"]})
login = "123ollyOllyOxenFree456"
tap = " / ".join(" ".join(TAP.get(c,c) for c in w.lower()) for w in MSG.split())
inv = {v:k for k,v in TAP.items()}
assert " ".join("".join(inv.get(t,t) for t in w.split()) for w in tap.split(" / ")) == MSG.lower()
out = {"loginPassword":login,"keyboardShift":SHIFT,"loginKeysToPress":"".join(map(press,login)),"folderPassword":PW.strip("!"),"folderDecoy":DECOY.strip("!"),
 "t9FileName":"".join(TAP[c][0] for c in "dontlook"),"t9Message":MSG,"t9Code":tap,"ceo":"MadisonP_OPP_CEO","hunter":"l337BugHun73r","teams":teams}
open(os.path.join(os.path.dirname(__file__),"../config/answers.js"),"w").write("// Made by tools/make-answers.py\nwindow.ANSWERS = "+json.dumps(out,indent=1)+";\n")
print(out["loginKeysToPress"], out["t9FileName"]); print(tap)
