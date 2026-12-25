# Escape From Y2K

Proof of concept for a New Year's Eve escape room.

- `index.html`: the player desktop, shown on the projector
- `control/`: the game runner's phone page
- `net.js`: passes messages between the two through Supabase Realtime
- `sounds.js`: all sound effects; add your own files in `FILES`

Change the game length with `START_MINUTES` in `index.html`.
Add `?room=test` to both addresses to use a separate channel for testing.
