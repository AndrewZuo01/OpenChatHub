# OpenChatHub

Publish a collection of AI conversations on your own domain. Readers can follow a discussion turn by turn, switch to **Prompts only**, and remix a prompt in the editor before exporting it. Each installation serves one creator and their readers.

[Browse the application source](https://github.com/AndrewZuo01/OpenChatHub/tree/codex/creator-hub)

## Run locally

Use Node.js 22.19 or 24, npm, and a persistent disk for SQLite.

```sh
git clone --branch codex/creator-hub https://github.com/AndrewZuo01/OpenChatHub.git
cd OpenChatHub
npm ci
cp .env.example .env.local
```

Set a unique `ADMIN_PASSWORD` and your display name in `CREATOR`. Set `SITE_URL` to the exact browser origin without a trailing slash. The default is http://localhost:3000.

```sh
npm run build
npm start
```

Open the site and select **Sign in or sign up → Creator sign-in**. Choose **New prompt** or **Import**. Review each message, remove personal information, and choose free access, a monthly membership, or a one-time price. Titles and categories are public. Readers can create their own accounts.

## Languages

The interface starts in US English. Choose English (US), 简体中文, Español, or Français near the bottom of the sidebar. Your browser remembers your choice. Built-in examples change languages. Imported and published conversations keep their original wording.

Follow the site in a JSON Feed 1.1 reader at `/feed`. For localized examples, use `/feed?lang=zh-CN`, `/feed?lang=es`, or `/feed?lang=fr`. Paid entries expose metadata only.

## Import and export

| Source | Supported input |
| --- | --- |
| ChatGPT | Export ZIP or conversations.json, active branch only |
| Claude | Export ZIP or conversations.json in chat_messages order |
| Gemini | Google Takeout activity JSON or HTML, or AI Studio JSON with contents or chunkedPrompt |
| OpenChatHub | JSON exported from the reader or editor |

The browser parses files up to 100 MB each. Only the text you publish goes to the server. Takeout activity may contain prompts alone. HTML imports use the first segment of each activity. Attachments, inactive branches, and tool state are omitted. Check the preview before publishing.

Export Markdown for notes or OpenChatHub JSON to reimport on another instance. Third-party services may not support restoring conversations.

## Payments and hosting

Prices are in US dollars. Set MONTHLY_CENTS to 500 for a $5 monthly plan. Use Stripe test keys and PayPal sandbox credentials. For PayPal subscriptions, provide a matching monthly plan ID with a single billing cycle and no setup fee. Unconfigured payment methods stay disabled.

The server checks payment status with the provider on access. PayPal purchases require the buyer to return from checkout for capture. Provider errors can temporarily lock content. Manage Stripe subscriptions in the merchant dashboard and PayPal subscriptions through automatic payments.

This is a development preview. Before accepting live payments, test both providers in their sandboxes and complete webhook reconciliation, self-service billing, refund handling, and dispute handling. Use separate databases for testing and production.

Run a single process, back up the data directory, and configure HTTPS and login rate limits. Set EXAMPLES=off to remove sample posts. Account recovery and multi-node hosting are not available yet.

## Verification

Run `npm test` for importer and round-trip checks. For the browser smoke test, install Chrome, build the app, then run the following isolated test server locally.

```sh
SITE_URL=http://localhost:3179 DATA_DIR=data/qa ADMIN_PASSWORD=local-test-only npm start -- -H 127.0.0.1 -p 3179
```

In a second terminal run `node test/browser.js`.
