[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Usogakie/word-snake-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Usogakie/word-snake-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Sable the Word Serpent — Lexicon Garden

**WORD SERPENT — Sable's Lexicon Garden: 6 realms, 120 words, 4 powers, 20 feats, 3 modes — guide Sable to spell every word back to life**

Sable is a word serpent who lives in the Lexicon Garden, a walled garden where the words are fading. Guide Sable to eat letters in the right order, spell each target word back to life, and bloom one patch of the garden per word.

## The twist

- **Venom letters** — poison look-alikes that sit near the true letter and cost a life. You have to *read* the word, not just chase the nearest tile.
- **Word chains** — the last letter of a finished word is the first letter of the next word. Chained words pay +50.
- **Golden letters** — a rare second copy of the next letter, hiding near the garden edge, worth double points.

## What is in the game

- 6 themed realms (Meadow, Kitchen, Cosmos, Ocean, Forest, Library), each with its own palette and 20 words with clues — 120 words in all.
- 3 modes: Story (walk all 6 realms in order), Blitz (60 seconds, spell as many words as you can), Zen (no lives lost).
- 4 power-ups: Golden Letter, Shield, Slow-Time, Magnet.
- 20 feats, from First Bloom to Master of the Garden.
- 3 lives, combo multiplier up to x8, particles, screen shake, and WebAudio beeps generated live (no audio files, no network).

## How to play

Steer Sable with Arrow keys / WASD or the on-screen pad. Eat the glowing letter — the next letter of the target word, shown at the top with its clue. Finish the word to bloom it and raise your combo. A wrong letter or a venom letter breaks the combo and costs a life, unless your Shield is up.

## Run it

Serve `game/` with any static server and open `index.html` — no build step, no network:

```sh
cd game
python3 -m http.server 8080
# open http://localhost:8080
```

## License

MIT — see [LICENSE](LICENSE).
