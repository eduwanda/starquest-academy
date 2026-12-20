# Bahan submit DoraHacks — Stellar Hacks: Full Orbit

Deadline: **29 Desember 2026, 20.00 UTC**. Pool $10.000 XLM, 10 tempat.

## Judul proyek
StarQuest Academy — Math badges kids can keep forever, recorded on Stellar

## Deskripsi singkat (untuk form)
StarQuest Academy is a kids' math adventure game (ages 5–10) by eduwanda. Children answer 10 friendly questions across three levels, earn up to 3 stars, and their achievement badge is recorded as a real transaction on the Stellar testnet — publicly verifiable on the explorer. No ads, no sign-up, no personal data, no real money: gameplay runs fully in the browser, and only the anonymous result (level, score, stars) is written on-chain as account data entries plus a memo.

## Masalah & solusi
Kids' learning apps bury motivation under ads, accounts, and points that vanish. StarQuest makes the reward real and permanent: a badge anyone can verify on Stellar, while collecting zero child data. Stellar's fast, near-free transactions are what make per-achievement recording practical.

## Track / kategori
Game / Education / Consumer app (tema bebas — Full Orbit). Bila form meminta track spesifik, pilih yang paling dekat dengan game/consumer.

## Tech stack
- Vanilla JavaScript game (no build step), Node.js server
- `@stellar/stellar-sdk`, Horizon testnet, Friendbot funding
- `manageData` operations + memo per badge; explorer receipts in UI

## Bukti jalan di Stellar (testnet)
- Badge account: `GBJ7CVZPI45JIFKK3BGZE54O5XFZ3QB2PGNLJ4RGTOQQUDO2P4EJR4EY`
- Tx 1 (API): https://stellar.expert/explorer/testnet/tx/e90acf31d33f4bedb198e9e9a5ce8fb985f96f8339e4d6b09c64c978215cc1f0 (ledger 6346597)
- Tx 2 (full gameplay di browser): https://stellar.expert/explorer/testnet/tx/746033017c5d5e67b4555284f70fc9eacf5124a92be410c2bcd582b2c0394c57 (ledger 6346613)

## Link yang diisi saat submit
- Repo publik GitHub: _(diisi setelah Aa push)_
- Demo video: `docs/demo-slideshow.mp4` (sementara) / video narasi dari `docs/demo-script.md`
- Screenshot: `screenshots/1-home.png`, `2-question.png`, `3-badge.png`

## Checklist sebelum submit
- [ ] Akun DoraHacks Aa + daftar hackathon Stellar Hacks: Full Orbit
- [ ] Akun GitHub Aa + repo publik `starquest-academy` + push (pastikan `.stellar-testnet-key.json` TIDAK ikut — sudah di .gitignore)
- [ ] Isi form: judul, deskripsi, track, tech stack, link repo, tx proof, screenshot, demo video
- [ ] Submit sebelum 29 Des 2026 20.00 UTC
- [ ] Bila menang: KYC ID/selfie + formulir pajak oleh Aa sendiri
