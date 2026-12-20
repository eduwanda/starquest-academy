# ⭐ StarQuest Academy

**Solve. Shine. Keep your badge forever.**

StarQuest Academy is a kids' math adventure game (ages 5–10) built for **Stellar Hacks: Full Orbit**. Children answer 10 friendly math questions across three levels, earn up to 3 stars, and their achievement badge is recorded as a **real transaction on the Stellar testnet** — publicly verifiable on the explorer, with no ads, no sign-up, and no personal data.

![StarQuest Academy home](screenshots/1-home.png)

## The problem

Kids' learning apps are full of ads, accounts, and throwaway points that vanish when the app closes. Parents want motivation without surveillance; children want proof that their achievement is real and theirs to keep.

## The solution

- **Play first, chain second.** Gameplay runs entirely in the browser and works offline. Only the finished, anonymous result (level, score, stars) is sent to the server.
- **A badge that actually exists.** The server writes the achievement as Stellar account data entries plus a memo in a signed testnet transaction. The game shows the transaction hash and explorer link immediately.
- **Safe by design.** No child name, no account, no tracking, no ads. Testnet XLM has no monetary value; the badge account is funded free by Friendbot. No real money ever moves.
- **Honest fallback.** If the network is unreachable, the game still celebrates the stars and clearly says the badge could not be recorded yet, with a retry button.

![Answering a question](screenshots/2-question.png)

## How to play

1. Pick a level: 🌱 Sprout (add/subtract to 20), 🚀 Rocket (multiply/divide), 🌌 Galaxy (mixed, bigger numbers).
2. Answer 10 questions. Streaks earn bonus points.
3. Accuracy decides your stars: 9–10 correct = ★★★, 7–8 = ★★, 5–6 = ★.
4. Your badge is recorded on Stellar testnet; open the explorer link to verify it.

![Badge recorded on Stellar testnet](screenshots/3-badge.png)

## Stellar integration (testnet)

- Network: **Stellar testnet** via Horizon (`https://horizon-testnet.stellar.org`), SDK `@stellar/stellar-sdk`.
- On first run the server creates a throwaway keypair (stored locally in `.stellar-testnet-key.json`, mode 600, git-ignored) and funds it with Friendbot.
- Each badge is one transaction with two `manageData` operations (a unique `badge-*` entry holding level/score/stars/correct/total/timestamp, and `starquest:latest`) plus a text memo, signed and submitted to Horizon. Submission uses plain form-encoded XDR over fetch for resilience on flaky networks.
- Badge account: `GBJ7CVZPI45JIFKK3BGZE54O5XFZ3QB2PGNLJ4RGTOQQUDO2P4EJR4EY`
  - Explorer: https://stellar.expert/explorer/testnet/account/GBJ7CVZPI45JIFKK3BGZE54O5XFZ3QB2PGNLJ4RGTOQQUDO2P4EJR4EY

### Proof transactions (verify them)

| What | Transaction | Ledger |
| --- | --- | --- |
| First badge recorded via API (Level 2, 1180 pts, ★★★) | [`e90acf31d33f4bedb198e9e9a5ce8fb985f96f8339e4d6b09c64c978215cc1f0`](https://stellar.expert/explorer/testnet/tx/e90acf31d33f4bedb198e9e9a5ce8fb985f96f8339e4d6b09c64c978215cc1f0) | 6346597 |
| Full gameplay badge, played in a real browser (Level 2, 1400 pts, ★★★) | [`746033017c5d5e67b4555284f70fc9eacf5124a92be410c2bcd582b2c0394c57`](https://stellar.expert/explorer/testnet/tx/746033017c5d5e67b4555284f70fc9eacf5124a92be410c2bcd582b2c0394c57) | 6346613 |

## How to run

Requires Node.js 20+.

```bash
npm install
npm start
# open http://localhost:4173
```

That is the whole setup: no environment variables, no secrets to configure. The server creates and Friendbot-funds its own testnet account on first badge. `PORT` can override the port. `npm test` runs syntax checks.

## Architecture

```
public/index.html + styles.css + app.js   Game UI & logic (vanilla JS, no build step)
server.mjs                                Static server + POST /api/badge
  └─ @stellar/stellar-sdk                 Keypair, TransactionBuilder, manageData, memo
  └─ Horizon testnet                      Account load + transaction submission
  └─ Friendbot                            Free testnet funding
```

The badge endpoint validates and clamps every field (level, score, stars, correct, total) and stores nothing else.

## Market fit

StarQuest Academy is part of **eduwanda**, an existing Indonesian learning-products store for mothers (worksheets and kids' apps). The badge mechanic gives families a shareable, permanent record of a child's progress — a reason to return that points-in-an-app cannot match — while Stellar's fast, near-free transactions make per-achievement recording practical where other chains would be absurd.

## Roadmap

- Parent view: a read-only badge shelf per family code (still no child personal data).
- Classroom mode: teacher-issued class badges, one Stellar account per class.
- Soroban badge contract with non-transferable achievement tokens and level progression.
- Bahasa Indonesia + English toggle; more subjects (reading, science) from the eduwanda catalog.
- Optional mainnet graduation badge for course completion, parent-approved.

## Honest status

Working today: full game, 3 levels, star scoring, real testnet badge recording with explorer receipts, honest offline fallback. Not yet: user accounts (deliberately), Soroban contract, live hosted demo. The demo video in `docs/` is a screenshot slideshow; a narrated capture script is in `docs/demo-script.md`.

## License

MIT — see [LICENSE](LICENSE).
