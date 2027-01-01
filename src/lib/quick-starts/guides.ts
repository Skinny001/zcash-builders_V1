// Quick Starts — short public guides that need no account or application.
//
// Kept separate from the curriculum on purpose: guides have no lesson IDs, so
// they can never affect progress, XP or a cohort's program. This file imports
// nothing, so the tests can load it directly.
//
// Text fields may use `backticks` for inline code.

export interface GuideStep {
  title: string
  body: string
  /** A file the reader creates, in full. */
  file?: { name: string; code: string }
  /** Commands exactly as the reader should run them. */
  commands?: string
  /** What the reader should see, trimmed to the lines that matter. */
  output?: string
  /** Extra help shown after the commands and output. */
  note?: string
}

export interface QuickStart {
  slug: string
  title: string
  summary: string
  /** What the reader has at the end. */
  outcome: string
  minutes: number
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  tool: { name: string; version: string }
  /** The last time every step was run as written, and where; null until that is done. */
  tested: { on: string; platform: string } | null
  /** `check` is a command to confirm it; `guide` is the slug of the guide that covers it. */
  prerequisites: { label: string; check?: string; guide?: string }[]
  steps: GuideStep[]
  troubleshooting: { problem: string; fix: string }[]
}

export const QUICK_STARTS: QuickStart[] = [
  {
    slug: 'create-your-first-zcash-app',
    title: 'Create your first Zcash app',
    summary:
      'Scaffold a project with create-zcash-app and start a private Zcash network on your own machine.',
    outcome:
      'A project on your machine, a local Zcash network running beside it, and your own shielded address.',
    minutes: 10,
    difficulty: 'Beginner',
    tool: { name: 'create-zcash-app', version: '0.1.0-alpha.12' },
    tested: { on: '2027-01-01', platform: 'macOS on Apple silicon' },
    prerequisites: [
      { label: 'Node.js 20 or 22', check: 'node --version' },
      { label: 'pnpm 9, 10 or 11', check: 'pnpm --version' },
      { label: 'Docker with Docker Compose, running', check: 'docker compose version' },
    ],
    steps: [
      {
        title: 'Create the project',
        body:
          'This creates a folder called `my-shielded-app`, set up for regtest: a private Zcash network that runs only on your machine and uses coins with no value.',
        commands: `npx create-zcash-app@0.1.0-alpha.12 my-shielded-app --network regtest --regtest-stack lightwalletd --key-source generate
cd my-shielded-app
pnpm install`,
        note:
          'The tool generates a new key for this project and keeps it in `.env.local`. Don’t share that file or commit it, and never put a key from a real wallet in it.',
      },
      {
        title: 'Start your local network',
        body:
          'This starts a Zebra node and a lightwalletd server in Docker, then mines 110 blocks so the first coins can be spent. The first run also downloads the Docker images, so it can take a few minutes.',
        commands: 'npx zcash-dev regtest up --stack lightwalletd',
      },
      {
        title: 'Check that it is running',
        body: 'You should see one Zebra container and one lightwalletd container.',
        commands: `docker ps --format '{{.Names}} {{.Image}}'`,
        output: `zcash-regtest-lightwalletd-lightwalletd-1 electriccoinco/lightwalletd:v0.7.0
zcash-regtest-lightwalletd-zebra-1 zfnd/zebra:8.0.0`,
        note: 'If you use Docker for other projects, their containers appear in this list too.',
      },
      {
        title: 'Get your shielded address',
        body:
          'Your app already has an account. The Unified Address is the one to share when you want to receive shielded funds.',
        commands: 'npx zcash-dev address',
        output: `--- Configured Account Address ---
Network:          regtest
Account Index:    0
Unified Address:  uregtest1z…
Transparent:      tmP…`,
        note: 'Yours will be different. An address starting with `uregtest1` only works on a regtest network.',
      },
      {
        title: 'Stop the network when you’re done',
        body: 'This stops and removes the two containers. Running step 2 again starts a fresh network, without your earlier blocks or coins.',
        commands: 'npx zcash-dev regtest down --stack lightwalletd',
      },
    ],
    troubleshooting: [
      {
        problem: 'pnpm warns about “Ignored build scripts”',
        fix: 'You can carry on. The steps in this guide work without running those scripts.',
      },
      {
        problem: '“Cannot connect to the Docker daemon”',
        fix: 'Docker is installed but not running. Start Docker, wait until it is ready, then run the command again.',
      },
      {
        problem: '“Port is already allocated”',
        fix: 'Another program is using a port this network needs, often a different local Zcash network. Run `docker ps` to find it, stop it, then try again.',
      },
      {
        problem: 'The install fails or mentions an unsupported engine',
        fix: 'Compare `node --version` and `pnpm --version` with the versions listed under “Before you start”.',
      },
    ],
  },
  {
    slug: 'fund-a-shielded-address',
    title: 'Get a shielded address and fund it',
    summary: 'Send test coins to your own shielded address and see them arrive.',
    outcome: 'A confirmed shielded balance of 5 ZEC on your local network, ready to spend. These are test coins with no value.',
    minutes: 5,
    difficulty: 'Beginner',
    tool: { name: 'create-zcash-app', version: '0.1.0-alpha.12' },
    tested: { on: '2027-01-01', platform: 'macOS on Apple silicon' },
    prerequisites: [
      { label: 'The project from “Create your first Zcash app”', guide: 'create-your-first-zcash-app' },
      { label: 'Docker, running', check: 'docker compose version' },
    ],
    steps: [
      {
        title: 'Check that your network is running',
        body: 'Open a terminal in your `my-shielded-app` folder, then look for the Zebra and lightwalletd containers.',
        commands: `docker ps --format '{{.Names}} {{.Image}}'`,
        output: `zcash-regtest-lightwalletd-lightwalletd-1 electriccoinco/lightwalletd:v0.7.0
zcash-regtest-lightwalletd-zebra-1 zfnd/zebra:8.0.0`,
        note: 'Not in the list? Start the network with `npx zcash-dev regtest up --stack lightwalletd`. That command always starts a new, empty chain, so don’t run it again while you still need your coins.',
      },
      {
        title: 'Copy your shielded address',
        body: 'Copy the whole Unified Address. It is long, and it starts with `uregtest1`.',
        commands: 'npx zcash-dev address',
        output: `--- Configured Account Address ---
Network:          regtest
Account Index:    0
Unified Address:  uregtest1z…
Transparent:      tmP…`,
      },
      {
        title: 'Send yourself test coins',
        body: 'Your local network has a miner account that already holds coins. This sends 5 of them to you. Replace `YOUR_ADDRESS` with the address you copied.',
        commands: 'npx zcash-dev fund YOUR_ADDRESS 5',
        output: `✅ Funded successfully via LIGHTWALLETD stack!
Recipient: uregtest1z…
Amount:    5 ZEC (500000000 zatoshis)
Txid:      d8296caf…`,
        note: 'Some sync messages appear first. A zatoshi is the smallest unit of ZEC: 1 ZEC is 100,000,000 zatoshis.',
      },
      {
        title: 'Mine a block to confirm it',
        body: 'The payment is waiting to go into a block. On a public network, miners do this for you. On regtest, you decide when a block is mined.',
        commands: 'npx zcash-dev mine 1',
        output: `Mining 1 block(s) on LIGHTWALLETD regtest stack...
✅ Successfully mined 1 block(s) on Zebra.`,
      },
      {
        title: 'See your shielded balance',
        body: 'Your app scans the chain with its own key to find the coins that belong to you.',
        commands: 'npx zcash-dev balance',
        output: `--- Account Balance ---
Network:     regtest
Total:       5.00000000 ZEC (500000000 zatoshis)
Ironwood:    5.00000000 ZEC
Orchard:     0.00000000 ZEC
Sapling:     0.00000000 ZEC
Transparent: 0.00000000 ZEC
Confirmed:   5.00000000 ZEC
Pending:     0.00000000 ZEC`,
        note: 'The coins are in Ironwood, the newest shielded pool. Leave the network running if you want to send a payment next.',
      },
    ],
    troubleshooting: [
      {
        problem: 'The balance is still 0',
        fix: 'Run `npx zcash-dev mine 1`, then check again. New coins don’t show in the balance until they are in a block.',
      },
      {
        problem: '“Invalid recipient address”',
        fix: 'Replace `YOUR_ADDRESS` with your full Unified Address, with no spaces or line breaks.',
      },
      {
        problem: '“No connection established” or “ECONNREFUSED”',
        fix: 'Your local network isn’t running. Start it as shown in step 1, then fund your address again.',
      },
    ],
  },
  {
    slug: 'send-a-shielded-payment',
    title: 'Send your first shielded payment',
    summary: 'Preview a payment, send it with a private memo, and see what the chain reveals about it.',
    outcome: 'A confirmed shielded payment with an encrypted memo, and a look at what other people can see.',
    minutes: 10,
    difficulty: 'Beginner',
    tool: { name: 'create-zcash-app', version: '0.1.0-alpha.12' },
    tested: { on: '2027-01-01', platform: 'macOS on Apple silicon' },
    prerequisites: [
      { label: 'The 5 ZEC from “Get a shielded address and fund it”', guide: 'fund-a-shielded-address' },
      { label: 'Your local network, still running', check: 'npx zcash-dev balance' },
    ],
    steps: [
      {
        title: 'Choose someone to pay',
        body: 'The tool comes with ten test accounts. In your `my-shielded-app` folder, list them and copy the address after `UA:` under Account #1.',
        commands: 'npx zcash-dev fixtures',
        output: `--- Fixture Accounts (regtest) ---
[Account #0]
UA:   uregtest1c…
UFVK: uviewregtest1t…

[Account #1]
UA:   uregtest17…
UFVK: uviewregtest1d…`,
        note: 'The keys to these accounts are public, so only use them on regtest.',
      },
      {
        title: 'Preview the payment',
        body: 'Without `--yes`, this is a dry run: it shows the amount and the estimated fee, and sends nothing. Replace `RECIPIENT_ADDRESS` with the address you copied.',
        commands: 'npx zcash-dev send --to RECIPIENT_ADDRESS --amount 0.1 --memo "Coffee payment"',
        output: `=== Transaction Dry Run ===
Network:   regtest
Recipient: uregtest17…
Amount:    0.1 ZEC (10000000 zatoshis)
Fee:       0.00002000 ZEC (2000 zatoshis) [estimated (ZIP-317, 2 outputs assumed)]
Endpoint:  127.0.0.1:39067
Memo:      Coffee payment
Status:    DRY RUN ONLY — transaction was NOT broadcast.
Pass --yes to sign and broadcast this transaction.`,
        note: 'The dry run doesn’t check the address or your balance, so read the recipient and the amount yourself.',
      },
      {
        title: 'Send it',
        body: 'Run the same command with `--yes` at the end. Copy the Txid it prints, because you’ll use it in the last step.',
        commands: 'npx zcash-dev send --to RECIPIENT_ADDRESS --amount 0.1 --memo "Coffee payment" --yes',
        output: `✅ Transaction broadcast successfully!
Txid:      03bc3bbb…
Fee:       0.00002000 ZEC (2000 zatoshis)`,
      },
      {
        title: 'Confirm it and check your balance',
        body: 'Mine a block to confirm the payment. Your balance goes down by 0.1 ZEC plus the fee.',
        commands: `npx zcash-dev mine 1
npx zcash-dev balance`,
        output: `Total:       4.89998000 ZEC (489998000 zatoshis)
Ironwood:    4.89998000 ZEC
Confirmed:   4.89998000 ZEC`,
      },
      {
        title: 'See what other people can see',
        body: 'This reads your payment straight from the node, without your key. Replace `YOUR_TXID` with the Txid from step 3.',
        commands: 'npx zcash-dev tx YOUR_TXID',
        output: `Status:         Mined in block 112 (1 confirmation)
Type:           Standard (Version 6, Overwintered)
Pools:          Ironwood
Fee:            0.00002000 ZEC (2,000 zatoshis)`,
        note: 'The fee and the pool are public. The sender, the recipient, the amount and the memo are not there: they are encrypted, and that is what makes the payment shielded.',
      },
    ],
    troubleshooting: [
      {
        problem: 'The balance hasn’t changed',
        fix: 'Run `npx zcash-dev mine 1`, then check again. The balance changes once the payment is in a block.',
      },
      {
        problem: 'You restarted the network and your coins are gone',
        fix: 'Starting the network creates a new chain. Fund your address again with the previous guide, then come back.',
      },
      {
        problem: '“No connection established” or “ECONNREFUSED”',
        fix: 'Your local network isn’t running. Start it with `npx zcash-dev regtest up --stack lightwalletd`, then fund your address again.',
      },
    ],
  },
  {
    slug: 'create-a-payment-link',
    title: 'Create a payment link',
    summary: 'Write a small script that turns an address, an amount and a memo into a ZIP 321 payment request.',
    outcome: 'A `zcash:` link that asks for an exact amount, and code that reads the link back so you can check it.',
    minutes: 10,
    difficulty: 'Intermediate',
    tool: { name: 'create-zcash-app', version: '0.1.0-alpha.12' },
    tested: { on: '2027-01-01', platform: 'macOS on Apple silicon' },
    prerequisites: [
      { label: 'The project from “Create your first Zcash app”', guide: 'create-your-first-zcash-app' },
      { label: 'A little JavaScript' },
    ],
    steps: [
      {
        title: 'Create the script',
        body: 'In your `my-shielded-app` folder, create a file called `payment-request.mjs` and paste this in. It builds a link, then reads it back.',
        file: {
          name: 'payment-request.mjs',
          code: `import { buildPaymentRequest, parsePaymentRequest, zatoshisToZec, zecToZatoshis } from '@zcash-app/sdk'

const address = process.argv[2]
if (!address) throw new Error('Add your address: node payment-request.mjs YOUR_ADDRESS')

const link = buildPaymentRequest({
  to: address,
  value: zecToZatoshis('0.25'),
  memo: 'Order 1042',
  label: 'Coffee',
})
console.log('Payment link:\\n' + link)

const request = parsePaymentRequest(link)
console.log('\\nPay to: ', request.to)
console.log('Amount: ', zatoshisToZec(request.value), 'ZEC')
console.log('Memo:   ', request.memo)
console.log('Label:  ', request.label)`,
        },
        note: 'The SDK counts in zatoshis, the smallest unit of ZEC. `zecToZatoshis` converts the amount exactly, with no rounding errors.',
      },
      {
        title: 'Copy your shielded address',
        body: 'This is where the payment should go. Copy the whole Unified Address. Your local network doesn’t need to be running.',
        commands: 'npx zcash-dev address',
        output: `Unified Address:  uregtest1z…`,
      },
      {
        title: 'Build and check the link',
        body: 'Replace `YOUR_ADDRESS` with the address you copied. Then compare the details under the link with the ones in your script.',
        commands: 'node payment-request.mjs YOUR_ADDRESS',
        output: `Payment link:
zcash:uregtest1z…?amount=0.25000000&memo=T3JkZXIgMTA0Mg&label=Coffee

Pay to:  uregtest1z…
Amount:  0.25 ZEC
Memo:    Order 1042
Label:   Coffee`,
        note: 'A memo is encrypted once it’s on the chain, but not inside the link. Anyone who sees the link can read the address, the amount and the memo.',
      },
      {
        title: 'Make it your own',
        body: 'Change the amount, memo or label in the script, then run it again. In an app, you would show the link as a button or a QR code for the customer’s wallet to open.',
        commands: 'node payment-request.mjs YOUR_ADDRESS',
        note: 'Keep the label to one word. This version writes a space as `+`, which some wallets may show as a plus sign. Memos can contain spaces.',
      },
    ],
    troubleshooting: [
      {
        problem: '“Cannot find package” for @zcash-app/sdk',
        fix: 'Save the script inside your `my-shielded-app` folder and run it from there. If you haven’t installed the project yet, run `pnpm install` first.',
      },
      {
        problem: '“Add your address”',
        fix: 'Put your Unified Address at the end of the command, after the file name.',
      },
      {
        problem: 'The link has the wrong address',
        fix: 'The SDK doesn’t check addresses when it builds a link. Copy your Unified Address again and make sure nothing is missing.',
      },
    ],
  },
]

export function getQuickStart(slug: string): QuickStart | undefined {
  return QUICK_STARTS.find(guide => guide.slug === slug)
}

/** The guide to suggest after this one, or undefined after the last. */
export function getNextQuickStart(slug: string): QuickStart | undefined {
  const index = QUICK_STARTS.findIndex(guide => guide.slug === slug)
  return index < 0 ? undefined : QUICK_STARTS[index + 1]
}
