# AGENTS.md — run instructions for judges

```bash
npm install
npm start
# open http://localhost:4173, pick Level 2, answer 10 questions
```

- Node.js 20+. No environment variables or secrets needed.
- The server auto-creates a Stellar **testnet** keypair in `.stellar-testnet-key.json` (git-ignored) and funds it via Friendbot on the first badge.
- After finishing a quest, the result screen shows the real testnet transaction hash with an explorer link.
- Proof tx: https://stellar.expert/explorer/testnet/tx/746033017c5d5e67b4555284f70fc9eacf5124a92be410c2bcd582b2c0394c57
- `npm test` = syntax checks for server and client.
