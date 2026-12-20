// StarQuest Academy server: static game + Stellar testnet badge recorder.
// Testnet only. No real money, no child personal data: a badge record is an
// anonymous achievement (level, score, stars, timestamp) written as account
// data entries + memo on a throwaway testnet account funded by Friendbot.
import { createServer } from "node:http";
import { readFile, writeFile, chmod, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import * as StellarSdk from "@stellar/stellar-sdk";

const ROOT = fileURLToPath(new URL(".", import.meta.url));
const PUBLIC = join(ROOT, "public");
const KEY_FILE = join(ROOT, ".stellar-testnet-key.json");
const PORT = process.env.PORT || 4173;
const HORIZON = "https://horizon-testnet.stellar.org";
const FRIENDBOT = "https://friendbot.stellar.org";
const EXPLORER = "https://stellar.expert/explorer/testnet";

const server = new StellarSdk.Horizon.Server(HORIZON);
let keypair = null;

async function loadOrCreateKeypair() {
  try {
    const raw = JSON.parse(await readFile(KEY_FILE, "utf8"));
    keypair = StellarSdk.Keypair.fromSecret(raw.secret);
  } catch {
    keypair = StellarSdk.Keypair.random();
    await writeFile(KEY_FILE, JSON.stringify({ secret: keypair.secret(), publicKey: keypair.publicKey(), network: "testnet" }, null, 2), { mode: 0o600 });
    await chmod(KEY_FILE, 0o600);
  }
  return keypair;
}

async function ensureFunded() {
  try {
    await server.loadAccount(keypair.publicKey());
    return false;
  } catch {
    const res = await fetch(`${FRIENDBOT}?addr=${encodeURIComponent(keypair.publicKey())}`);
    if (!res.ok) throw new Error(`Friendbot funding failed: HTTP ${res.status}`);
    return true;
  }
}

// Record one badge: manageData entries hold the achievement, the memo names it.
// Returns the real testnet transaction hash + explorer link.
async function recordBadge({ level, score, stars, correct, total }) {
  await ensureFunded();
  const account = await server.loadAccount(keypair.publicKey());
  const stamp = new Date().toISOString();
  const badgeId = `badge-${Date.now().toString(36)}`;
  const asciiLevel = level.replace(/[^\x20-\x7E]/g, "-");
  const value = `StarQuest|${asciiLevel}|score=${score}|stars=${stars}|${correct}/${total}|${stamp}`.slice(0, 64);
  const tx = new StellarSdk.TransactionBuilder(account, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase: StellarSdk.Networks.TESTNET,
  })
    .addOperation(StellarSdk.Operation.manageData({ name: badgeId.slice(0, 64), value }))
    .addOperation(StellarSdk.Operation.manageData({ name: "starquest:latest", value: `${level}|${score}|${stars}stars`.slice(0, 64) }))
    .addMemo(StellarSdk.Memo.text(`StarQuest badge ${stars}stars`.slice(0, 28)))
    .setTimeout(60)
    .build();
  tx.sign(keypair);
  // Submit via plain fetch (form-encoded XDR) — more resilient than the SDK
  // transport on flaky networks; Horizon returns the same receipt.
  const submitRes = await fetch(`${HORIZON}/transactions`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ tx: tx.toXDR() }),
  });
  const result = await submitRes.json().catch(() => ({}));
  if (!submitRes.ok || !result.hash) {
    const codes = result?.extras?.result_codes;
    throw new Error(`Horizon rejected badge tx: HTTP ${submitRes.status}${codes ? " " + JSON.stringify(codes) : ""}`);
  }
  return {
    hash: result.hash,
    ledger: result.ledger,
    account: keypair.publicKey(),
    explorerTx: `${EXPLORER}/tx/${result.hash}`,
    explorerAccount: `${EXPLORER}/account/${keypair.publicKey()}`,
    badgeId,
    recordedAt: stamp,
  };
}

const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".json": "application/json" };

function sendJson(res, code, obj) {
  res.writeHead(code, { "content-type": "application/json" });
  res.end(JSON.stringify(obj));
}

const http = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/api/health") {
      return sendJson(res, 200, { ok: true, app: "StarQuest Academy", network: "stellar-testnet", account: keypair?.publicKey() || null });
    }
    if (url.pathname === "/api/badge" && req.method === "POST") {
      let body = "";
      for await (const chunk of req) { body += chunk; if (body.length > 4096) throw new Error("body too large"); }
      const data = JSON.parse(body || "{}");
      const clean = {
        level: String(data.level || "Level 1").slice(0, 24),
        score: Math.max(0, Math.min(100000, Number(data.score) || 0)),
        stars: Math.max(0, Math.min(3, Number(data.stars) || 0)),
        correct: Math.max(0, Math.min(100, Number(data.correct) || 0)),
        total: Math.max(1, Math.min(100, Number(data.total) || 10)),
      };
      const receipt = await recordBadge(clean);
      return sendJson(res, 200, { ok: true, ...clean, ...receipt });
    }
    const rel = url.pathname === "/" ? "index.html" : normalize(url.pathname).replace(/^\/+/, "");
    const file = join(PUBLIC, rel);
    if (!file.startsWith(PUBLIC)) { res.writeHead(403); return res.end("forbidden"); }
    const info = await stat(file).catch(() => null);
    if (!info?.isFile()) { res.writeHead(404); return res.end("not found"); }
    res.writeHead(200, { "content-type": MIME[extname(file)] || "application/octet-stream" });
    res.end(await readFile(file));
  } catch (err) {
    sendJson(res, 500, { ok: false, error: String(err?.message || err).slice(0, 300) });
  }
});

await loadOrCreateKeypair();
http.listen(PORT, () => {
  console.log(`StarQuest Academy: http://localhost:${PORT}`);
  console.log(`Stellar testnet account: ${keypair.publicKey()}`);
  console.log(`Explorer: ${EXPLORER}/account/${keypair.publicKey()}`);
});
