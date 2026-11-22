"""
Builds the documentary timeline from the narration script + storyboard.

Narration timing: 150 wpm (within the 145–150 brief) with measured pauses.
If a recorded narration is supplied later, pass a JSON of measured segment
durations (--measured file.json) and every visual, subtitle and music cue re-times.

usage: python3 tools/doc_timeline.py docs/psychology-of-wealth/script.json src/doc/timeline.json [--measured durations.json]
"""
import json
import sys

script = json.load(open(sys.argv[1]))
OUT = sys.argv[2]
measured = {}
if "--measured" in sys.argv:
    measured = json.load(open(sys.argv[sys.argv.index("--measured") + 1]))

WPM = 150.0
GAP = 0.45          # breath between paragraphs
CH_END_GAP = 0.8    # extra settle at the end of a chapter
LEAD_IN = 2.0
DUR = {"title": 8.5, "chapter": 5.2, "final": 10.5, "credits": 6.0}

# ---------------------------------------------------------------- storyboard: one visual beat per segment
SB = {
    "P0a": ("twolives", {"mode": "intro"}),
    "P0b": ("statement", {"bg": "colonnade", "lines": ["SO WHAT HAPPENED", "IN BETWEEN?"], "accent": "BETWEEN?"}),
    "P0c": ("factors", {"mode": "circumstances"}),
    "P1a": ("architecture", {"mode": "foundation", "labels": ["DEBT IS DANGEROUS", "PROPERTY IS SAFE", "MONEY IS STRESS", "NOT FOR PEOPLE LIKE US", "SAVE FOR A RAINY DAY", "SPEND IT WHILE YOU CAN"]}),
    "P1b": ("research", {"ref": "karlsson2009", "tag": "RESEARCH", "authors": "Karlsson, Loewenstein & Seppi", "year": "2009", "title": "The Ostrich Effect", "finding": "People pay less attention to financial information when they expect it to be bad news.", "figure": {"type": "ostrich"}}),
    "P1c": ("research", {"ref": "bell2019", "tag": "RESEARCH", "authors": "Bell, Chetty, Jaravel, Petkova & Van Reenen", "year": "2019", "title": "Who Becomes an Inventor in America?", "finding": "Children who grew up exposed to inventors were far more likely to become inventors themselves.", "figure": {"type": "exposure"}}),
    "P1d": ("statement", {"bg": "stairs", "lines": ["ASSUMPTIONS", "CAN BE EXAMINED."], "accent": "EXAMINED.", "eyebrow": "INTERPRETATION"}),
    "P1e": ("architecture", {"mode": "reveal", "labels": ["BELIEFS", "EXPECTATIONS", "ASSUMPTIONS"], "upper": ["DECISIONS", "BEHAVIOUR", "OUTCOMES"]}),
    "P2a": ("duality", {}),
    "P2b": ("attention", {"ref": "simons1999"}),
    "P2c": ("nodes", {"layout": "network", "center": "CURIOSITY", "labels": ["DESIGN", "FINANCE", "PSYCHOLOGY", "HISTORY", "ENGINEERING", "LOGISTICS", "PEOPLE", "WRITING", "DATA", "CRAFT"]}),
    "P2d": ("list", {"variant": "gap", "items": ["SOMEONE ELSE MUST BE DOING IT", "I'M NOT QUALIFIED", "IT'S TOO RISKY TO ASK"], "left": "SEEING", "right": "ACTING"}),
    "P2e": ("nodes", {"layout": "tree", "center": "A VAGUE POSSIBILITY", "labels": ["SPEAK TO 3 PEOPLE", "TEST A SMALL VERSION", "ASK ONE CUSTOMER"], "leaf": "INFORMATION"}),
    "P2f": ("statement", {"bg": "colonnade", "lines": ["TIME · SAVINGS", "A SAFETY NET"], "accent": "SAFETY NET", "eyebrow": "THE RESOURCES TO ACT"}),
    "P3a": ("balance", {"mode": "choice", "ref": "mischel1989"}),
    "P3b": ("balance", {"mode": "reliable", "ref": "watts2018"}),
    "P3c": ("bars", {"variant": "bandwidth"}),
    "P3d": ("chart", {"kind": "discount"}),
    "P3e": ("bars", {"variant": "default"}),
    "P3f": ("flow", {}),
    "P3g": ("statement", {"bg": "stairs", "lines": ["SMALL MECHANISMS,", "REPEATED FOR YEARS."], "accent": "REPEATED"}),
    "P4a": ("research", {"ref": "quoteinvestigator", "tag": "MYTH CHECK", "authors": "Quote Investigator", "year": "2011", "title": "“The Eighth Wonder of the World”", "finding": "No reliable evidence that Albert Einstein ever said it. The mathematics, however, is real.", "figure": {"type": "myth"}}),
    "P4b": ("chart", {"kind": "compound"}),
    "P4c": ("chart", {"kind": "compound-decade"}),
    "P4d": ("chart", {"kind": "fan"}),
    "P4e": ("nodes", {"layout": "branches"}),
    "P4f": ("statement", {"bg": "colonnade", "lines": ["IS TODAY BORROWING", "FROM TOMORROW?"], "accent": "TOMORROW?"}),
    "P5a": ("chart", {"kind": "value"}),
    "P5b": ("research", {"ref": "shefrin1985", "tag": "RESEARCH", "authors": "Shefrin & Statman  ·  Arkes & Blumer", "year": "1985", "title": "Holding Losers, Chasing Sunk Costs", "finding": "Investors tend to hold falling investments too long, and people persist because of what they have already spent.", "figure": {"type": "sunk"}}),
    "P5c": ("list", {"variant": "questions", "items": ["What would I advise a friend to do?", "What evidence would change my mind?", "Starting from scratch today, would I still choose this?"]}),
    "P5d": ("bars", {"variant": "barber"}),
    "P5e": ("fog", {}),
    "P5f": ("matrix", {}),
    "P5g": ("statement", {"bg": "stairs", "lines": ["A DECISION", "IS ONLY A PLAN."], "accent": "PLAN."}),
    "P6a": ("abundance", {}),
    "P6b": ("nodes", {"layout": "venn", "labels": ["TECHNICAL SKILL", "CLEAR COMMUNICATION"], "center": "HARD TO REPLACE"}),
    "P6c": ("research", {"ref": "macnamara2014", "tag": "MYTH CHECK", "authors": "Macnamara, Hambrick & Oswald", "year": "2014", "title": "Deliberate Practice and Performance", "finding": "Across many fields, practice explained a minority of the differences in performance: about 12% overall.", "figure": {"type": "donut", "pct": 12}}),
    "P6d": ("loop", {"labels": ["ATTEMPT", "FEEDBACK", "ADJUST", "COMPETENCE"], "center": "APPLY, DON'T COLLECT"}),
    "P6e": ("nodes", {"layout": "value", "center": "YOU", "labels": ["PROBLEMS SOLVED", "TIME SAVED", "RISKS REDUCED", "WORK DONE WELL"]}),
    "P6f": ("list", {"variant": "ifthen", "ref": "gollwitzer2006"}),
    "P6g": ("statement", {"bg": "colonnade", "lines": ["KNOWLEDGE → ACTION", "ACTION → CONSISTENCY"], "accent": "CONSISTENCY"}),
    "P7a": ("statement", {"bg": "fracture", "lines": ["NOT A GIFT.", "INFORMATION."], "accent": "INFORMATION."}),
    "P7b": ("list", {"variant": "dials", "ref": "peterson1984"}),
    "P7c": ("list", {"variant": "reframe", "items": ["Why does this always happen to me?", "What did I control?", "What did I not?", "What would I do differently, with the same information?"]}),
    "P7d": ("route", {"mode": "comparison", "ref": "luttmer2005"}),
    "P7e": ("route", {"mode": "reroute"}),
    "P7f": ("statement", {"bg": "stairs", "lines": ["KEEP THE GOAL.", "CHANGE THE ROUTE."], "accent": "ROUTE."}),
    "P8a": ("pattern", {}),
    "P8b": ("chart", {"kind": "habit"}),
    "P8c": ("loop", {"labels": ["BEHAVIOUR", "EVIDENCE", "IDENTITY", "CHOICE"], "center": "WHO YOU BECOME"}),
    "P8d": ("nodes", {"layout": "rings", "center": "YOUR CHOICES", "labels": ["YOUR RESPONSES", "YOUR LEARNING"], "outer": ["THE ECONOMY", "LUCK", "WHERE YOU BEGAN", "OTHER PEOPLE"]}),
    "P8e": ("nodes", {"layout": "network", "center": "LEARNING", "labels": ["NEW TOOLS", "NEW MARKETS", "NEW SKILLS", "FEEDBACK", "MENTORS", "MISTAKES", "READING", "PRACTICE"]}),
    "P8f": ("factors", {"mode": "both"}),
    "P8g": ("twolives", {"mode": "reprise"}),
    "P8h": ("architecture", {"mode": "complete", "labels": ["BELIEFS", "EXPECTATIONS", "ASSUMPTIONS"], "upper": ["DECISIONS", "BEHAVIOUR", "OUTCOMES"]}),
}

beats = []
t = LEAD_IN
segs = script["segments"]
for i, s in enumerate(segs):
    kind = s.get("kind", "narration")
    if kind == "narration":
        words = len(s["text"].split())
        d = measured.get(s["id"], words / WPM * 60.0)
        nxt = segs[i + 1] if i + 1 < len(segs) else None
        gap = GAP + (CH_END_GAP if nxt is not None and nxt.get("kind") in ("chapter", "title", "final") else 0.0)
        module, params = SB[s["id"]]
        beat = {"id": s["id"], "kind": "narration", "ch": s["ch"], "module": module, "params": params, "t0": round(t, 3), "narr": [round(t, 3), round(t + d, 3)], "text": s["text"], "src": s.get("src", [])}
        t += d + gap
        beat["t1"] = round(t, 3)
        beats.append(beat)
    else:
        d = DUR[kind]
        beat = {"id": s["id"], "kind": kind, "module": kind, "params": {k: v for k, v in s.items() if k not in ("id", "kind")}, "t0": round(t, 3), "t1": round(t + d, 3), "narr": None}
        if kind == "chapter":
            beat["ch"] = s["ch"]
        t += d
        beats.append(beat)
# first beat begins at 0 (lead-in belongs to the opening shot)
beats[0]["t0"] = 0.0
total = round(t, 3)
json.dump({"fps": 120, "duration": total, "title": script["title"], "subtitle": script["subtitle"], "beats": beats}, open(OUT, "w"), indent=1, ensure_ascii=False)
narr_total = sum(b["narr"][1] - b["narr"][0] for b in beats if b["narr"])
print(f"{len(beats)} beats | total {total:.1f}s = {total / 60:.2f} min | narration {narr_total / 60:.2f} min")
