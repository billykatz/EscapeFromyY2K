# Escape From Y2K

A New Year's Eve escape room for four teams on four computers, plus one game runner.

| Page | Address |
|---|---|
| Player stations | `?team=1`, `?team=2`, `?team=3`, `?team=4` |
| Game runner | `control/` |

Useful extras: `?room=test` uses a separate channel for rehearsals, and `?speed=10` runs a station 10x faster.
Use the same `room` on every page.

## Changing things
| File | What it holds |
|---|---|
| `config/theme.js` | Colors and fonts |
| `config/timing.js` | Animation, typing and message timing |
| `config/script.js` | All dialogue, hints and runner notes |
| `config/files.js` | What is inside the File System |
| `config/assets.js` | Which image and sound files to use |
| `config/ascii.js` | ASCII faces |
| `config/answers.js` | Puzzle answers, made by `tools/make-answers.py` |

To swap art, put your file in `images/` and change its name in `config/assets.js`.
If answers change, open `print/index.html` and print new prop sheets.

## Team names
Enter each team's name on the runner page. It becomes their login and chat name, exactly as typed.
Names survive a reset, and can be entered before the stations are connected: keep the runner page open and each station gets its name as it loads.

## Hints and score
Players can ask Mr. Staples (CD step) or l337BugHun73r (registers, folders, File System, secret message and authorization code) for two or three hints per puzzle.
Three hints add 1, 1 and 2 minutes to the final score. Two hints add 1 and 2 (`minutes` in `config/script.js`). Hints the runner sends are free.
The runner page shows each team's hints, then their full results (times, hints, Minesweeper wins and final score) once they summon the mantis.

## If the internet drops
Hold Ctrl+Alt (Ctrl+Option on a Mac) on a station and press:
N next step, B back a step, R right CD, W wrong CD, S shock, A again, L louder, C popups cleared, M mantis summoned, F finale.
