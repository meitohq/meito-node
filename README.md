<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://meito.dev/brand/meito-logo-on-dark.svg">
  <img src="https://meito.dev/brand/meito-logo.svg" alt="Meito" height="40">
</picture>

# Meito Node.js SDK

The official Node.js library for the [Meito API](https://meito.dev/docs), written in TypeScript:
one API to read
catalogs and change listings across stores and marketplaces, with a preview before every write
and an undo after it.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://meito.dev/brand/launch-wrong-price-on-dark.png">
  <img src="https://meito.dev/brand/launch-wrong-price.png" alt="A tent's price is about to change from €50.40 to €5.04. Meito warns that the price drops by 90%, and the Apply button waits until a person ticks that they agree. Headline: A typo? Nothing is written until you say yes." width="800">
</picture>

Every type and method is generated from the API's
[OpenAPI document](https://api.meito.dev/v1/openapi.json), so the SDK always matches the API it
was released with. It has no dependencies and runs wherever `fetch` does: Node.js 22+, Deno, Bun,
edge runtimes and browsers.

## Set it up with your coding agent

Paste this into Claude Code, Codex, Cursor or another coding agent:

```text
Set up Meito in this project and make a first change on its sandbox.

Meito is one API for stores and marketplaces. Every change is previewed first, applied only after I agree, and can be undone.

1. Read https://meito.dev/llms.txt. It is the whole API reference.
2. Look for MEITO_API_KEY in the environment or in .env. If it is missing, ask me to sign in at https://meito.dev/sign-in, create a test key on the dashboard and save it in .env myself. Don't ask me to paste it in this chat, and keep .env out of git.
3. In a Node.js project, run npm install @meitohq/node. Otherwise call https://api.meito.dev directly.
4. List the stores the key reaches. A test key reaches three fake stores, so nothing real can change.
5. Find a product that two of those stores sell and preview one new price in both. Show me each price before and after, and wait for my yes.
6. Apply both changes and read the prices back. Then preview the undo, apply it, and check the old prices are back.
7. Tell me what you did and where Meito fits in this project.
```

## See one change, from preview to undo

[`examples/first-change.mjs`](examples/first-change.mjs) is the whole idea in one file: it lists the
stores, previews a price change, prints the price before and after, applies it and undoes it. It
runs on the sandbox's fake stores and refuses a live key.

Create a free test key on the [dashboard](https://meito.dev/dashboard/keys) and save it in a file
named `.env`, kept out of git, as `MEITO_API_KEY=mk_test_…`. Then:

```sh
npm install @meitohq/node
node --env-file=.env node_modules/@meitohq/node/examples/first-change.mjs
```

## Install

```sh
npm install @meitohq/node
```

## Use

Create a key on the [dashboard](https://meito.dev/dashboard). Keys starting `mk_test_` reach the
sandbox's fake stores; keys starting `mk_live_` reach your connected stores.

```ts
import { Meito } from "@meitohq/node";

const meito = new Meito({ apiKey: process.env.MEITO_API_KEY });

const { data: stores } = await meito.stores.list();

// Every product of a store, page after page.
for await (const product of meito.paginate(meito.products.list, {
  store_id: stores[0].id,
})) {
  console.log(product.title, product.price_minor, product.stock);
}

// Every write is previewed first, then applied, and can be undone.
const change = await meito.changes.preview({
  store_id: stores[0].id,
  items: [{ action: "update", product_id: "…", set: { stock: 12 } }],
});
const applied = await meito.changes.apply({ change_id: change.id });
const undo = await meito.changes.undo({ change_id: applied.id });
```

Methods are named after the API's operation IDs: `meito.products.list()` is
`GET /v1/products`, `meito.changes.apply()` is `POST /v1/changes/apply`. The
[API reference](https://meito.dev/docs) documents every parameter and field.

## Options

```ts
new Meito({
  apiKey: "mk_test_…", // defaults to the MEITO_API_KEY environment variable
  baseUrl: "https://api.meito.dev",
  maxRetries: 2, // retries after a network error, a timeout or an error the API marks retryable
  timeoutMs: 60_000, // per attempt
  fetch, // your own fetch implementation
  userAgent: "my-app/1.2.0", // sent in User-Agent after the SDK's own meito-node/<version>
});
```

Each method also takes call options: `idempotencyKey`, `requestId`, `signal`, `timeoutMs` and
`maxRetries`.

## Writes are idempotent

Every write sends an `Idempotency-Key`. The SDK generates one per call and keeps it across its
own retries, so a retried write replays the first result instead of applying twice. Pass your own
`idempotencyKey` to retry safely across processes.

## Errors

A failed call throws a `MeitoError` carrying the API's error body:

```ts
import { MeitoError } from "@meitohq/node";

try {
  await meito.changes.apply({ change_id });
} catch (error) {
  if (error instanceof MeitoError) {
    error.status; // 409, or null when no response arrived
    error.code; // "change_stale", "timeout", "connection_error", …
    error.retryable; // whether the same request may succeed if sent again
    error.invalidFields; // fields to fix, for a rejected request
    error.agentHint; // a concrete next step for an automated caller
    error.requestId; // quote it when asking for support
  }
}
```

## About this repository

This repository is generated from the Meito API's contracts on every API release; changes made
here directly are overwritten. Report problems at pere@meito.dev.

## License

[MIT](LICENSE)
