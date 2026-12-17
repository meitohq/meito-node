<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://meito.dev/brand/meito-logo-on-dark.svg">
  <img src="https://meito.dev/brand/meito-logo.svg" alt="Meito" height="40">
</picture>

# Meito Node.js SDK

The official Node.js library for the [Meito API](https://meito.dev/docs), written in TypeScript:
one API to read
catalogs and change listings across stores and marketplaces, with a preview before every write
and an undo after it.

Every type and method is generated from the API's
[OpenAPI document](https://api.meito.dev/v1/openapi.json), so the SDK always matches the API it
was released with. It has no dependencies and runs wherever `fetch` does: Node.js 22+, Deno, Bun,
edge runtimes and browsers.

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
