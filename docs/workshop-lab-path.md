# Workshop lab path — create-zcash-app

> Status: supported stack **pinned to `create-zcash-app` / `zcash-dev` 0.1.0-alpha.12**
> (current release as of 2027-01-01). Updated from alpha.9 using the alpha.12
> release docs. **All five checkpoints were re-run on 2027-01-01** (macOS on Apple
> silicon, Node.js 22, pnpm 10), not yet on a clean machine.
> Resolves issue #6. Source of truth:
> [Ultra-Tech-code/create-zcash-app](https://github.com/Ultra-Tech-code/create-zcash-app)
> — `docs/src/ch02-quickstart.md`, `CHANGELOG.md`, `KNOWN_ISSUES.md`.

This is the reproducible lab path the workshop teaches. It replaces the old
Zallet JSON-RPC / `zcash-devtool` lessons. Everything here runs on a **local
regtest devnet** — no real or testnet funds — and the evidence each learner
submits is listed per checkpoint.

The path uses the **`zcash-dev` CLI**, not the raw `@zcash-app/sdk` function
signatures. That is deliberate: the CLI gives beginners a stable, scriptable
surface while exercising the same engine (see *SDK signatures* below).

---

## 1. Supported version and stack

| Piece | Pin |
| --- | --- |
| Scaffolder / CLI | `create-zcash-app` + `zcash-dev` **0.1.0-alpha.12** |
| SDK | `@zcash-app/sdk` + `@zcash-app/core` **0.1.0-alpha.12** (native napi-rs core) |
| Wallet DB | `zcash_client_sqlite` 0.24.0 |
| Local node | Zebra **8.0.0** + lightwalletd **0.7.0**, via Docker Compose (regtest/local only) |
| Network for labs | **regtest** (NU6.3 + NU7 active from block 2, NU8 from block 5) |
| Runtime | Node.js v20 or v22 LTS · pnpm v9 or v11 · Docker + Docker Compose |

> The Zebra 8.0.0 pin is for regtest/local stacks only — it is **not** a mainnet
> node recommendation. Pin the
> version in each cohort and re-run this path on any SDK bump before a workshop
> (see the create-zcash-app version contract in the V3 spec).

---

## 2. Prerequisites

```bash
node --version    # v20.x or v22.x
pnpm --version    # v9.x or v11.x
docker --version  # Docker Compose required
```

---

## 3. The reproducible regtest path

Five checkpoints: **setup → identity → funding → detection → send.** Each lists
the command, the output to expect (trimmed), and the evidence the learner
submits on the platform.

### Checkpoint 1 — Setup

```bash
npx create-zcash-app@0.1.0-alpha.12 my-shielded-app --network regtest --regtest-stack lightwalletd --key-source generate
cd my-shielded-app
pnpm install
npx zcash-dev regtest up --stack lightwalletd
```

`regtest up` configures `zebra.toml` with the Account 0 miner address, starts
the Zebra + lightwalletd containers, and mines 110 blocks (coinbase maturity).
Verify:

```bash
docker ps --format '{{.Names}} {{.Image}}'
# zcash-regtest-lightwalletd-zebra-1  zfnd/zebra:8.0.0
# zcash-regtest-lightwalletd-lightwalletd-1  electriccoinco/lightwalletd:v0.7.0
```

**Evidence:** the `docker ps` line showing `zfnd/zebra:8.0.0` running.

### Checkpoint 2 — Identity

```bash
npx zcash-dev address
```

```text
--- Configured Account Address ---
Network:          regtest
Account Index:    0
Unified Address:  uregtest1z…
Transparent:      tmP…
```

**Evidence:** the learner's own regtest Unified Address.

### Checkpoint 3 — Funding

```bash
npx zcash-dev fund <YOUR_UA> 5.0
npx zcash-dev mine 1
```

`fund` sends 5 ZEC from the miner account and prints a txid and a
`GetTreeState` anchor verification; `mine 1` confirms it.

```text
✅ Funded successfully via LIGHTWALLETD stack!
Amount:    5.0 ZEC (500000000 zatoshis)
Txid:      d8296caf…
```

**Evidence:** the funding **txid**.

### Checkpoint 4 — Detection

```bash
npx zcash-dev balance
```

```text
--- Account Balance ---
Network:     regtest
Total:       5.00000000 ZEC (500000000 zatoshis)
Ironwood:    5.00000000 ZEC
Confirmed:   5.00000000 ZEC
Pending:     0.00000000 ZEC
```

**Evidence:** the balance block showing 5 ZEC **Confirmed** in the Ironwood pool.

### Checkpoint 5 — Send

Always dry-run first (computes the ZIP-317 fee, broadcasts nothing):

```bash
npx zcash-dev send --to <RECIPIENT_UA> --amount 0.1 --memo "Coffee payment"
```

```text
=== Transaction Dry Run ===
Fee:    0.00002000 ZEC (2000 zatoshis) [estimated (ZIP-317, 2 outputs assumed)]
Status: DRY RUN ONLY — transaction was NOT broadcast.
```

Then broadcast with `--yes`, confirm, and re-check:

```bash
npx zcash-dev send --to <RECIPIENT_UA> --amount 0.1 --memo "Coffee payment" --yes
npx zcash-dev mine 1
npx zcash-dev balance
```

```text
✅ Transaction broadcast successfully!
Txid:   03bc3bbb…
Fee:    0.00002000 ZEC (2000 zatoshis)
```

**Evidence:** the broadcast **txid** and the post-send balance: 5 ZEC minus
the fee, and minus 0.1 if the recipient is someone else.

> The fee was 0.00002 ZEC when this path was re-run on alpha.12. Since alpha.10 it
> depends on the network and block height, so yours may differ. The dry run does
> not check the recipient address or the balance.

---

## 4. Testnet and mainnet — current limitations

**Keep the send checkpoint on regtest.** NU8 is supported since alpha.10, and
sending under NU8 is verified on regtest. Broadcasting an NU8 transaction on
public testnet or mainnet is still **untested** by the SDK maintainers, so do not
teach it as working. Mainnet stays out of scope.

Other limits to state plainly in the workshop:

- **Faucet needs an explicit URL.** `dev.faucet` / `zcash-dev faucet` no longer
  defaults to a local URL — pass `ztapUrl` or set `ZCASH_FAUCET_URL`.
- **No recorded live mainnet read-only checks**, and the **testnet first-sync
  duration is not benchmarked** — don't promise sync times.
- **Custom wallet boundary (`transaction.rs`) has not had an independent
  security review** — regtest learning only; never move real funds.
- **Zaino stack is experimental** (unreleased branch, regtest-only, plaintext
  gRPC, ~525 s first build). Teach the **lightwalletd** stack by default.

---

## 5. Not available yet — mark as unavailable in lessons

These are explicitly out of scope until implemented upstream; lessons must say
so rather than imply they work:

- **ZIP-318 value-pool migration** (Orchard → Ironwood) — runtime untested;
  regtest activates NU6.3 + NU7 at block 2 and can't hold a pre-activation
  Orchard note.
- **`reset` / `faucet` as turnkey helpers** — faucet requires an explicit URL
  (above); treat as not-plug-and-play.
- **Browser / WASM / WASI build** — no WASI target builds (halo2 multicore,
  tokio, libsqlite3-sys).
- **grpc-web transport** — not available; the labs use native gRPC via the
  local stack.
- **Framework adapters** (drop-in Next.js/Express helpers beyond the scaffolded
  template) — not shipped.

---

## 6. SDK signatures (resolved in alpha.11)

Issue #6 raised two questions about `@zcash-app/sdk`. Both now have an answer:

1. **Amount type.** `send()` always takes **zatoshis**, as a `bigint` (preferred)
   or a safe-integer `number`. Use `zecToZatoshis("1.5")` to convert from ZEC.
   Anything else throws `InvalidAmountError`.
2. **Key handling.** Pass `from: account`. `spendingKeyBytes` still exists but is
   documented as advanced; do not use it in lessons.

Lessons still teach the **`zcash-dev` CLI** by default. Its `--amount` takes ZEC,
unlike the SDK, so point out the difference before showing SDK code.

---

## 7. How this maps to the platform

- The Stage-2 send lab (`lab-02`, "Shielded Transaction Sender") is the home for
  checkpoints 3–5; checkpoints 1–2 belong to the Stage-2 setup lesson.
- Lab submission evidence is no longer just a URL + notes: students submit the
  **funding txid, the confirmed-balance block, and the broadcast txid** from
  checkpoints 3–5, plus their repo link. These are reproducible on any grader's
  regtest.
- Pin alpha.12 in the cohort and re-run this whole path on any SDK bump before
  the workshop opens (freeze window from the version contract).
