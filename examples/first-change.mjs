/**
 * One change from start to end: preview a price, apply it, undo it.
 *
 * It runs on Meito's sandbox, three fake stores that every test key reaches, so nothing real can
 * change. Create a free test key at https://meito.dev/dashboard/keys, save it in a file named .env
 * as MEITO_API_KEY=mk_test_… and run:
 *
 *   npm install @meitohq/node
 *   node --env-file=.env node_modules/@meitohq/node/examples/first-change.mjs
 */
import { Meito, MeitoError } from "@meitohq/node";

const apiKey = process.env.MEITO_API_KEY ?? "";

// A key typed on the command line stays in the shell's history, so none is read from there.
if (process.argv.length > 2) {
  stop("This example takes no arguments. Put your test key in MEITO_API_KEY.");
}
if (!apiKey) {
  stop(
    "MEITO_API_KEY is not set. Create a free test key at https://meito.dev/dashboard/keys.",
  );
}
// A live key reaches real stores. This example changes a price without asking, so it refuses one.
if (!apiKey.startsWith("mk_test_")) {
  stop(
    "This example runs only with a test key, one that starts with mk_test_.",
  );
}

const meito = new Meito({ apiKey, baseUrl: process.env.MEITO_BASE_URL });

try {
  // 1. The stores this key reaches.
  const { data: stores } = await meito.stores.list();
  console.log("Stores:");
  for (const { name, platform } of stores)
    console.log(`  ${name} (${platform})`);

  // 2. Preview 10% off one product. Meito reads the store and writes nothing.
  const store = stores[0];
  const { data: products } = await meito.products.list({
    store_id: store.id,
    limit: 1,
  });
  const product = products[0];
  const change = await meito.changes.preview({
    store_id: store.id,
    items: [
      {
        action: "update",
        product_id: product.id,
        set: { price_minor: Math.round(product.price_minor * 0.9) },
      },
    ],
  });
  const { before, after } = change.items[0];
  console.log(`\nPreview: ${product.title} in ${store.name}`);
  console.log(`  before ${money(before.price_minor, product.currency)}`);
  console.log(`  after  ${money(after.price_minor, product.currency)}`);

  // 3. Apply it. In your own app, show the preview to a person first and wait for their yes.
  await apply(change);
  console.log(`\nApplied. The store now says ${await priceNow(product)}`);

  // 4. Undo it. An undo is a new preview, so it is applied the same way.
  const undo = await meito.changes.undo({ change_id: change.id });
  await apply(undo);
  console.log(`Undone.  The store now says ${await priceNow(product)}`);
} catch (error) {
  if (!(error instanceof MeitoError)) throw error;
  stop([error.message, error.agentHint].filter(Boolean).join("\n"));
}

/** Apply a previewed change; anything but fully applied stops the example. */
async function apply({ id }) {
  const { status } = await meito.changes.apply({ change_id: id });
  if (status !== "applied") stop(`The change ended as ${status}.`);
}

/** The product's price, read again from Meito. */
async function priceNow({ id, currency }) {
  const { data } = await meito.products.list({ id });
  return money(data[0].price_minor, currency);
}

/** Prices are whole numbers in the currency's smallest unit: 1999 is €19.99. */
function money(minor, currency) {
  const format = new Intl.NumberFormat("en", { style: "currency", currency });
  return format.format(
    minor / 10 ** format.resolvedOptions().maximumFractionDigits,
  );
}

function stop(message) {
  console.error(message);
  process.exit(1);
}
