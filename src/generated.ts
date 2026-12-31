// Generated from the Meito OpenAPI document by @meitohq/contracts (src/sdk/typescript.ts).
// Do not edit: run `pnpm run contract:generate` in the Meito repository instead.
import type { RequestOptions, Transport } from "./core.js";

/** The API this SDK was generated from: Meito API 0.1.0. */
export const API_VERSION = "0.1.0";
/** Where the API is served. */
export const DEFAULT_BASE_URL = "https://api.meito.dev";

/** The body of every error response. */
export type ErrorBody = {
  /** Stable machine-readable code, such as invalid_request or internal_error. */
  code: string;
  /** Short explanation that is safe to show. */
  message: string;
  /** Quote this when asking for support. */
  request_id: string;
  /** Whether the same request may succeed if sent again. */
  retryable: boolean;
  /** Fields to fix, present when the request was rejected. */
  invalid_fields?: {
    /** Location of the problem, such as body.items.0.sku or header.idempotency-key. */
    path: string;
    /** What is wrong with that field. */
    message: string;
  }[];
  /** A concrete next step for an automated caller. */
  agent_hint?: string;
};

/** Response of `GET /v1/health`. */
export type HealthReadResponse = {
  /** Always ok while the process is serving. */
  status: "ok";
  /** Name of the service. */
  service: string;
  /** Server time, ISO 8601 in UTC. */
  timestamp: string;
};

/** Parameters of `GET /v1/stores`. */
export type StoresListParams = {
  /** Only the stores of this client: the client_ref given when creating their connect link. */
  client_ref?: string;
};

/** Response of `GET /v1/stores`. */
export type StoresListResponse = {
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  /** The stores this key can reach. */
  data: {
    /** Store ID: the connection ID for a live store, stable for the sandbox. */
    id: string;
    /** Where the store lives. A test key's sandbox stores report the platform each one stands in for: Shopify, eBay and Etsy. */
    platform: "sandbox" | "shopify" | "ebay" | "etsy" | "woocommerce" | "prestashop" | "amazon" | "tiktok_shop";
    /** The store's name on its platform. */
    name: string;
    /** ISO 4217 code, such as EUR. */
    currency: string;
    /** Whose client the store belongs to: the client_ref of the connect link that connected it (POST /v1/connect-links), or null for the workspace's own stores. */
    client_ref: string | null;
  }[];
  /** A next step, present when the list is empty. */
  agent_hint?: string;
};

/** Parameters of `GET /v1/connections`. */
export type ConnectionsListParams = {
  /** Only the stores of this client: the client_ref given when creating their connect link. */
  client_ref?: string;
};

/** Response of `GET /v1/connections`. */
export type ConnectionsListResponse = {
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  /** Connections, oldest first. */
  data: {
    /** Connection ID; the same value is the store_id of its products and stores. */
    id: string;
    /** Where the store lives. A test key's sandbox stores report the platform each one stands in for: Shopify, eBay and Etsy. */
    platform: "sandbox" | "shopify" | "prestashop" | "woocommerce" | "ebay" | "etsy" | "amazon" | "tiktok_shop";
    /** The store's name on its platform; the seller's username on eBay, the shop's name on Etsy and TikTok Shop, the seller's store name on Amazon with the marketplace. */
    store_name: string;
    /** The platform's address for the store: x.myshopify.com for Shopify, the store's URL (https://shop.example.com) for PrestaShop and WooCommerce, null for eBay, where a seller account has no address of its own, for Etsy and TikTok Shop, whose shops Meito knows by their ID, and for Amazon, where one connection is one seller account in one marketplace. */
    store_domain: string | null;
    /** connected works; needs_reconnect means the platform refused Meito's access and the merchant must reconnect (open Meito from the Shopify admin, connect the PrestaShop store again with a working webservice key, connect the WooCommerce store again and approve Meito there, or connect the eBay account, Etsy shop, Amazon seller account or TikTok shop again); disconnected means the app was removed. */
    status: "connected" | "needs_reconnect" | "disconnected";
    /** Products in Meito's catalog copy of this store. */
    product_count: number;
    /** The catalog import: pending or running while the copy is being filled, failed when the last attempt gave up, idle otherwise. eBay and Etsy stores are imported again every 5 hours, because their terms limit how old listing data may be. */
    import_status: "idle" | "pending" | "running" | "failed";
    /** When the catalog copy was last completed; null before the first import. An eBay or Etsy store's products leave the API once they are more than 6 hours old. */
    last_imported_at: string | null;
    /** Whose client the store belongs to: the client_ref of the connect link that connected it (POST /v1/connect-links), or null for the workspace's own stores. */
    client_ref: string | null;
  }[];
  /** A next step, present when the list is empty. */
  agent_hint?: string;
};

/** Parameters of `POST /v1/connect-links`. */
export type ConnectCreateParams = {
  /** Your own ID for this client: up to 128 letters, digits, and _ . : -. Every store they connect carries it. Do not use a name or an email address. */
  client_ref: string;
  /** Where the client's browser goes when they finish: https://, or http://localhost while you develop. Meito adds meito_result, meito_link_id and, once connected, meito_store_id to its query. */
  return_url: string;
  /** Your name as this client knows it, shown on the page instead of the one saved on the dashboard. A live link needs one of the two. */
  brand_name?: string;
  /** An https:// image shown beside the name, instead of the one saved on the dashboard. */
  brand_logo_url?: string;
  /** How long the link works: 5 to 1440 minutes, 60 by default. */
  expires_in_minutes?: number;
};

/** Response of `POST /v1/connect-links`. */
export type ConnectCreateResponse = {
  /** Link ID; read its outcome with it. */
  id: string;
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  /** Your ID for the client, as you sent it. */
  client_ref: string;
  /** pending until the client connects a store; connected once they did; expired when the time ran out first. */
  status: "pending" | "connected" | "expired";
  /** Why the client's last attempt connected nothing: declined (they or the platform said no), linked_elsewhere (the store already belongs to another account or client) or failed (the platform did not answer or refused). The link still works while it is pending. Null when nothing went wrong. */
  failure: "declined" | "linked_elsewhere" | "failed" | null;
  /** The store the client connected, as in GET /v1/stores; null until then, or once that store was disconnected and deleted. */
  store_id: string | null;
  /** Where the client's browser goes back to. */
  return_url: string;
  /** ISO 8601, UTC. */
  created_at: string;
  /** When the link stops working. A client who starts connecting just before gets up to 30 minutes to finish. */
  expires_at: string;
  /** When the store was connected; null until then. */
  completed_at: string | null;
  /** Send the client here: redirect their browser to it or give them the link. It connects one store, once. Anyone who has it can use it, so give it only to this client. */
  url: string;
};

/** Parameters of `GET /v1/connect-links`. */
export type ConnectReadParams = {
  /** The link's ID, from POST /v1/connect-links. */
  id: string;
};

/** Response of `GET /v1/connect-links`. */
export type ConnectReadResponse = {
  /** Link ID; read its outcome with it. */
  id: string;
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  /** Your ID for the client, as you sent it. */
  client_ref: string;
  /** pending until the client connects a store; connected once they did; expired when the time ran out first. */
  status: "pending" | "connected" | "expired";
  /** Why the client's last attempt connected nothing: declined (they or the platform said no), linked_elsewhere (the store already belongs to another account or client) or failed (the platform did not answer or refused). The link still works while it is pending. Null when nothing went wrong. */
  failure: "declined" | "linked_elsewhere" | "failed" | null;
  /** The store the client connected, as in GET /v1/stores; null until then, or once that store was disconnected and deleted. */
  store_id: string | null;
  /** Where the client's browser goes back to. */
  return_url: string;
  /** ISO 8601, UTC. */
  created_at: string;
  /** When the link stops working. A client who starts connecting just before gets up to 30 minutes to finish. */
  expires_at: string;
  /** When the store was connected; null until then. */
  completed_at: string | null;
};

/** Parameters of `GET /v1/products`. */
export type ProductsListParams = {
  /** Only this product; the list is empty when there is none. */
  id?: string;
  /** Only this store's products: a connection ID from GET /v1/connections. */
  store_id?: string;
  /** next_cursor from the previous page. */
  cursor?: string;
  /** Products per page, 1 to 100; 50 by default. With view=full a page holds at most 50. */
  limit?: number;
  /** full adds each product's details (description, photos, categories, product type, brand), which are long: ask for them when you need them. summary by default. */
  view?: "summary" | "full";
};

/** Response of `GET /v1/products`. */
export type ProductsListResponse = {
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  data: {
    /** Meito's ID for this product in the catalog copy. */
    id: string;
    /** The connection the product comes from. */
    store_id: string;
    platform: "sandbox" | "shopify" | "prestashop" | "woocommerce" | "ebay" | "etsy" | "amazon" | "tiktok_shop";
    /** The platform's own ID, such as gid://shopify/ProductVariant/1, a PrestaShop product ID with its combination (12 or 12-34), a WooCommerce product or variation ID (123), or an eBay listing ID, with its variation (110000000003/sku%3ASHIRT-M), or sku:<SKU> for an Inventory API item that is not listed, or an Etsy listing ID, with its variation's option value IDs for a listing with variations (1500000003-10001, or 1500000003-10001_60001 for two options), or the seller's own SKU on Amazon, or a TikTok Shop product ID with its SKU ID (1729592969712207008-1729592969712207012). */
    external_id: string;
    sku: string | null;
    /** EAN, UPC or ISBN, when the store has one. */
    barcode: string | null;
    title: string;
    /** Price in the currency's minor unit: 1999 is 19.99 EUR. For PrestaShop, the tax-excluded retail price (with a combination's price impact), as the shop's webservice holds it. For WooCommerce, the current price (the sale price while a sale runs), as the store holds it. */
    price_minor: number;
    /** ISO 4217 code. */
    currency: string;
    /** Sellable quantity across the store's locations. */
    stock: number;
    /** The match linking this product to the same product in other stores (GET /v1/matches), or null. */
    match_id: string | null;
    /** Only with view=full: the fields an update can also set. For Shopify, WooCommerce and PrestaShop stores; null until the store's next import. Null for eBay, where reading them costs a call per listing: preview an update to see a listing's content, before and after. Null for the other platforms, whose content Meito does not change. */
    details?: {
      /** As the store holds it, usually HTML: show it as text, never run it. Empty when the product has none. */
      description: string;
      /** Whether the description is longer than the 20000 characters shown here. */
      description_truncated: boolean;
      /** Photo URLs, first one shown first; empty when it has none. */
      photos: string[];
      /** Its categories' ids, as in GET /v1/categories. */
      category_ids: string[];
      /** Shopify's product type, the merchant's own text; null elsewhere. */
      product_type: string | null;
      brand: string | null;
    } | null;
  }[];
  /** Pass as cursor for the next page; null on the last page. */
  next_cursor: string | null;
  /** A next step, present when the list is empty. */
  agent_hint?: string;
};

/** Parameters of `GET /v1/orders`. */
export type OrdersListParams = {
  /** Only this order; the list is empty when there is none. */
  id?: string;
  /** Only this store's orders: a connection ID from GET /v1/connections, or a sandbox store with a test key. */
  store_id?: string;
  /** Only the stores of this client: the client_ref given when creating their connect link. */
  client_ref?: string;
  /** Only orders with this status now. */
  status?: "unpaid" | "to_fulfill" | "fulfilled" | "refunded" | "cancelled" | "other";
  /** Only orders placed at or after this time (ISO 8601). */
  created_from?: string;
  /** Only orders placed at or before this time (ISO 8601). */
  created_to?: string;
  /** next_cursor from the previous page. */
  cursor?: string;
  /** Orders per page, 1 to 50; 20 by default. A page can hold fewer, even none, while next_cursor is set. */
  limit?: number;
};

/** Response of `GET /v1/orders`. */
export type OrdersListResponse = {
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  /** Newest first, all stores together. */
  data: {
    /** Meito's ID for this order. */
    id: string;
    store_id: string;
    platform: "sandbox" | "shopify" | "prestashop" | "woocommerce" | "ebay" | "etsy" | "amazon" | "tiktok_shop";
    /** Whose client the store belongs to: the client_ref of the connect link that connected it (POST /v1/connect-links), or null for the workspace's own stores. */
    client_ref: string | null;
    /** The platform's own ID, such as gid://shopify/Order/1, a WooCommerce or PrestaShop order ID (123) or an eBay order number (12-34567-89012). */
    external_id: string;
    /** The order number the merchant sees, such as 1001; Shopify writes # before it, and PrestaShop's is the order's reference (XKBKNABJK). */
    number: string;
    /** unpaid: waiting for the payment, or it failed. to_fulfill: ready to ship, in full or in part (paid, or to be paid on delivery). fulfilled: everything shipped, or WooCommerce's completed. refunded: refunded in full. cancelled. other: a status a WooCommerce plugin added; platform_status names it. */
    status: "unpaid" | "to_fulfill" | "fulfilled" | "refunded" | "cancelled" | "other";
    /** The platform's own status: on WooCommerce its name (processing), on Shopify the payment and the fulfilment (paid, partially_fulfilled), on PrestaShop the state's name in the shop's language, on eBay the order's status (Completed) and any cancellation. */
    platform_status: string;
    /** ISO 4217 code of every amount: the store's own currency on Shopify, the order's elsewhere. */
    currency: string;
    /** What the buyer pays for the order as placed, in the currency's minor unit: 1999 is 19.99 EUR. It can include fees or tips that no other amount shows. */
    total_minor: number;
    tax_minor: number;
    shipping_minor: number;
    /** All discounts together. */
    discount_minor: number;
    /** Refunded so far. */
    refunded_minor: number;
    /** Whether the items' prices, the shipping and the discounts have tax in them. Always false on WooCommerce and PrestaShop, which keep them without tax, and on eBay, where tax_minor is only the tax eBay adds to the seller's price. */
    tax_included: boolean;
    items: {
      /** The product in GET /v1/products, or null when Meito's copy of the store does not have it (a deleted product, or an item typed in by hand). */
      product_id: string | null;
      /** The platform's own ID of the product or variant, as external_id in GET /v1/products; null when it has none. */
      external_id: string | null;
      sku: string | null;
      title: string;
      /** Units ordered, refunded ones included. */
      quantity: number;
      /** Price of one unit before discounts. */
      unit_price_minor: number;
      /** The line after its discounts. On Shopify a discount on the whole order is not in it, only in discount_minor. */
      total_minor: number;
    }[];
    /** When it was placed. */
    created_at: string;
    updated_at: string;
  }[];
  /** Stores you asked for whose orders are missing here, all or some. Empty when every store answered. */
  stores_left_out: {
    store_id: string;
    /** platform_unsupported: Meito reads no orders on this platform yet. permission_missing: the store has not given Meito access to its orders. needs_reconnect: the store must be connected again. unavailable: it did not answer in time, or not with orders; ask again. orders_unreadable: the store's other orders are here, but Meito cannot show some, such as ones in a plugin's own currency. */
    code: "platform_unsupported" | "permission_missing" | "needs_reconnect" | "unavailable" | "orders_unreadable";
    reason: string;
  }[];
  /** Pass as cursor for the next page; null on the last page. */
  next_cursor: string | null;
  /** A next step, when there is one. */
  agent_hint?: string;
};

/** Parameters of `POST /v1/orders/simulate`. */
export type OrdersSimulateParams = {
  /** The sandbox store that sells: sandbox-store-1, sandbox-store-2, or a client's fake Shopify or eBay store. */
  store_id: string;
  /** What is sold; a product in stock when absent. */
  product_id?: string;
  /** Units sold; 1 by default. */
  quantity?: number;
};

/** Response of `POST /v1/orders/simulate`. */
export type OrdersSimulateResponse = {
  /** Meito's ID for this order. */
  id: string;
  store_id: string;
  platform: "sandbox" | "shopify" | "prestashop" | "woocommerce" | "ebay" | "etsy" | "amazon" | "tiktok_shop";
  /** Whose client the store belongs to: the client_ref of the connect link that connected it (POST /v1/connect-links), or null for the workspace's own stores. */
  client_ref: string | null;
  /** The platform's own ID, such as gid://shopify/Order/1, a WooCommerce or PrestaShop order ID (123) or an eBay order number (12-34567-89012). */
  external_id: string;
  /** The order number the merchant sees, such as 1001; Shopify writes # before it, and PrestaShop's is the order's reference (XKBKNABJK). */
  number: string;
  /** unpaid: waiting for the payment, or it failed. to_fulfill: ready to ship, in full or in part (paid, or to be paid on delivery). fulfilled: everything shipped, or WooCommerce's completed. refunded: refunded in full. cancelled. other: a status a WooCommerce plugin added; platform_status names it. */
  status: "unpaid" | "to_fulfill" | "fulfilled" | "refunded" | "cancelled" | "other";
  /** The platform's own status: on WooCommerce its name (processing), on Shopify the payment and the fulfilment (paid, partially_fulfilled), on PrestaShop the state's name in the shop's language, on eBay the order's status (Completed) and any cancellation. */
  platform_status: string;
  /** ISO 4217 code of every amount: the store's own currency on Shopify, the order's elsewhere. */
  currency: string;
  /** What the buyer pays for the order as placed, in the currency's minor unit: 1999 is 19.99 EUR. It can include fees or tips that no other amount shows. */
  total_minor: number;
  tax_minor: number;
  shipping_minor: number;
  /** All discounts together. */
  discount_minor: number;
  /** Refunded so far. */
  refunded_minor: number;
  /** Whether the items' prices, the shipping and the discounts have tax in them. Always false on WooCommerce and PrestaShop, which keep them without tax, and on eBay, where tax_minor is only the tax eBay adds to the seller's price. */
  tax_included: boolean;
  items: {
    /** The product in GET /v1/products, or null when Meito's copy of the store does not have it (a deleted product, or an item typed in by hand). */
    product_id: string | null;
    /** The platform's own ID of the product or variant, as external_id in GET /v1/products; null when it has none. */
    external_id: string | null;
    sku: string | null;
    title: string;
    /** Units ordered, refunded ones included. */
    quantity: number;
    /** Price of one unit before discounts. */
    unit_price_minor: number;
    /** The line after its discounts. On Shopify a discount on the whole order is not in it, only in discount_minor. */
    total_minor: number;
  }[];
  /** When it was placed. */
  created_at: string;
  updated_at: string;
};

/** Parameters of `GET /v1/feeds`. */
export type FeedsReadParams = {
  /** The store to export: a connection ID from GET /v1/connections (Shopify, WooCommerce or PrestaShop), or a sandbox store with a test key. */
  store_id: string;
  /** meta (Facebook and Instagram catalogs), tiktok (TikTok Ads catalogs, not TikTok Shop), pinterest (Pinterest catalogs) or google (Google Merchant Center, for Google Shopping). */
  channel: "meta" | "tiktok" | "pinterest" | "google";
  /** next_cursor from the previous page. */
  cursor?: string;
  /** Products per page, 1 to 200; 100 by default. */
  limit?: number;
};

/** Response of `GET /v1/feeds`. */
export type FeedsReadResponse = {
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  store_id: string;
  /** meta (Facebook and Instagram catalogs), tiktok (TikTok Ads catalogs, not TikTok Shop), pinterest (Pinterest catalogs) or google (Google Merchant Center, for Google Shopping). */
  channel: "meta" | "tiktok" | "pinterest" | "google";
  /** This page as a file in the channel's format: UTF-8, comma-separated (tab-separated for google, which takes no CSV), a header row, then one line per product (no value spans lines). For a store of several pages, keep the first page's header and append every later page without its first line. */
  csv: string;
  /** Products in csv, not counting the header. */
  rows: number;
  /** Products of this page left out of csv because the channel would refuse them, and why. */
  skipped: {
    /** The product's id, as in GET /v1/products. */
    product_id: string;
    title: string;
    /** What the channel requires and the store does not give: link when shoppers cannot see the product (a draft, a disabled product, one not on the Shopify Online Store) or its address is longer than the channel takes, image_link when it has no image, price when it is zero. */
    missing: Array<"link" | "image_link" | "price">;
  }[];
  /** Products of this page that the feed's own rules leave out (GET /v1/feeds/rules). */
  left_out_by_rules: number;
  /** When Meito last finished reading the store, which is what the feed shows; null for a sandbox store or before the first import. */
  last_imported_at: string | null;
  /** Things to check before uploading the file, such as how the platform's prices relate to the product page. Empty when there are none. */
  notices: string[];
  /** Pass as cursor for the next page; null on the last page. */
  next_cursor: string | null;
  /** A next step, when there is one. */
  agent_hint?: string;
};

/** Parameters of `POST /v1/feeds`. */
export type FeedsCreateParams = {
  /** The store: a connection ID from GET /v1/connections (Shopify, WooCommerce or PrestaShop), or a sandbox store with a test key. */
  store_id: string;
  /** meta (Facebook and Instagram catalogs), tiktok (TikTok Ads catalogs, not TikTok Shop), pinterest (Pinterest catalogs) or google (Google Merchant Center, for Google Shopping). */
  channel: "meta" | "tiktok" | "pinterest" | "google";
};

/** Response of `POST /v1/feeds`. */
export type FeedsCreateResponse = {
  id: string;
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  store_id: string;
  /** Whose client the store belongs to: the client_ref of the connect link that connected it (POST /v1/connect-links), or null for the workspace's own stores. */
  client_ref: string | null;
  /** meta (Facebook and Instagram catalogs), tiktok (TikTok Ads catalogs, not TikTok Shop), pinterest (Pinterest catalogs) or google (Google Merchant Center, for Google Shopping). */
  channel: "meta" | "tiktok" | "pinterest" | "google";
  /** The address to paste in the channel's catalog manager as a scheduled feed. It answers the whole store as one file, without a key: anyone who has it can read the feed. */
  url: string;
  /** waiting: the first file is not built yet, and the address answers 503. ok: the last refresh worked. failing: the last refresh did not work; the address keeps serving the last good file, if there is one, and problem says why. */
  status: "waiting" | "ok" | "failing";
  /** Why the feed is failing; null otherwise. */
  problem: string | null;
  /** When the file being served was built; null before the first. */
  built_at: string | null;
  /** Products in the file; null before the first. */
  products_in: number | null;
  /** Products of the store left out of the file, by the channel's needs or by the feed's rules; GET /v1/feeds/check says why. */
  products_out: number | null;
  /** When the address was last opened, by the channel or anyone. */
  last_fetched_at: string | null;
  created_at: string;
  /** A next step, when there is one. */
  agent_hint?: string;
};

/** Parameters of `GET /v1/feeds/check`. */
export type FeedsCheckParams = {
  /** The store to check: a connection ID from GET /v1/connections (Shopify, WooCommerce or PrestaShop), or a sandbox store with a test key. */
  store_id: string;
  /** meta (Facebook and Instagram catalogs), tiktok (TikTok Ads catalogs, not TikTok Shop), pinterest (Pinterest catalogs) or google (Google Merchant Center, for Google Shopping). */
  channel: "meta" | "tiktok" | "pinterest" | "google";
  /** next_cursor from the previous page. */
  cursor?: string;
  /** Products checked per page, 1 to 200; 100 by default. */
  limit?: number;
};

/** Response of `GET /v1/feeds/check`. */
export type FeedsCheckResponse = {
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  store_id: string;
  /** meta (Facebook and Instagram catalogs), tiktok (TikTok Ads catalogs, not TikTok Shop), pinterest (Pinterest catalogs) or google (Google Merchant Center, for Google Shopping). */
  channel: "meta" | "tiktok" | "pinterest" | "google";
  /** Products this page checked. */
  checked: number;
  /** Of those, how many the feed includes; the rest are left out. */
  included: number;
  /** Of those, how many the feed's own rules leave out (GET /v1/feeds/rules); they are not checked further. */
  left_out_by_rules: number;
  /** The products of this page with a problem, each with every problem found; a product that is fine is not listed. */
  data: {
    /** The product's id, as in GET /v1/products. */
    product_id: string;
    title: string;
    /** Whether the feed has this product. */
    included: boolean;
    problems: {
      /** The feed's field that has the problem. */
      field: "title" | "description" | "price" | "link" | "image_link" | "brand" | "item_group_id" | "gtin" | "color" | "size" | "gender" | "age_group";
      /** missing: the store gives no value; too_long: over the channel's limit; invalid: not in the format the channel reads; unsupported: a kind of value the channel does not take. */
      code: "missing" | "too_long" | "invalid" | "unsupported";
      /** left_out: the product is not in the feed until this is fixed. limited: it is in the feed, but the channel may refuse it or show it worse. */
      effect: "left_out" | "limited";
      /** Why the channel refuses or limits it. */
      reason: string;
      /** What to do about it. */
      fix: string;
    }[];
  }[];
  /** When Meito last finished reading the store, which is what was checked; null for a sandbox store or before the first import. */
  last_imported_at: string | null;
  /** Things about the whole feed to check. Empty when there are none. */
  notices: string[];
  /** Pass as cursor for the next page; null on the last page. */
  next_cursor: string | null;
  /** A next step, when there is one. */
  agent_hint?: string;
};

/** Parameters of `GET /v1/feeds/links`. */
export type FeedsListParams = {
  /** Only this store's links. */
  store_id?: string;
  /** Only the stores of this client: the client_ref given when creating their connect link. */
  client_ref?: string;
};

/** Response of `GET /v1/feeds/links`. */
export type FeedsListResponse = {
  /** Newest first. */
  data: {
    id: string;
    /** test calls the sandbox; live calls your connected stores. */
    mode: "test" | "live";
    store_id: string;
    /** Whose client the store belongs to: the client_ref of the connect link that connected it (POST /v1/connect-links), or null for the workspace's own stores. */
    client_ref: string | null;
    /** meta (Facebook and Instagram catalogs), tiktok (TikTok Ads catalogs, not TikTok Shop), pinterest (Pinterest catalogs) or google (Google Merchant Center, for Google Shopping). */
    channel: "meta" | "tiktok" | "pinterest" | "google";
    /** The address to paste in the channel's catalog manager as a scheduled feed. It answers the whole store as one file, without a key: anyone who has it can read the feed. */
    url: string;
    /** waiting: the first file is not built yet, and the address answers 503. ok: the last refresh worked. failing: the last refresh did not work; the address keeps serving the last good file, if there is one, and problem says why. */
    status: "waiting" | "ok" | "failing";
    /** Why the feed is failing; null otherwise. */
    problem: string | null;
    /** When the file being served was built; null before the first. */
    built_at: string | null;
    /** Products in the file; null before the first. */
    products_in: number | null;
    /** Products of the store left out of the file, by the channel's needs or by the feed's rules; GET /v1/feeds/check says why. */
    products_out: number | null;
    /** When the address was last opened, by the channel or anyone. */
    last_fetched_at: string | null;
    created_at: string;
    /** A next step, when there is one. */
    agent_hint?: string;
  }[];
  /** A next step, when there is one. */
  agent_hint?: string;
};

/** Parameters of `POST /v1/feeds/delete`. */
export type FeedsDeleteParams = {
  /** The feed link's id, from GET /v1/feeds/links. */
  id: string;
};

/** Response of `POST /v1/feeds/delete`. */
export type FeedsDeleteResponse = {
  id: string;
  deleted: true;
};

/** Parameters of `GET /v1/feeds/rules`. */
export type RulesReadParams = {
  /** The store, as for GET /v1/feeds. */
  store_id: string;
  /** meta (Facebook and Instagram catalogs), tiktok (TikTok Ads catalogs, not TikTok Shop), pinterest (Pinterest catalogs) or google (Google Merchant Center, for Google Shopping). */
  channel: "meta" | "tiktok" | "pinterest" | "google";
};

/** Response of `GET /v1/feeds/rules`. */
export type RulesReadResponse = {
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  store_id: string;
  /** Whose client the store belongs to: the client_ref of the connect link that connected it (POST /v1/connect-links), or null for the workspace's own stores. */
  client_ref: string | null;
  /** meta (Facebook and Instagram catalogs), tiktok (TikTok Ads catalogs, not TikTok Shop), pinterest (Pinterest catalogs) or google (Google Merchant Center, for Google Shopping). */
  channel: "meta" | "tiktok" | "pinterest" | "google";
  rules: {
    /** What the rule is for, in a person's words. */
    name?: string;
    /** The products the rule is for: those that meet every condition. For 'either or', write two rules. Left out or empty, a set rule is for every product; a leave_out rule needs at least one. */
    when?: {
      /** The store's own value to look at, never one a rule rewrote. price_minor is in the currency's minor unit (1000 is 10.00 EUR); availability is 'in stock' or 'out of stock'; product_type is the merchant's own category. */
      field: "title" | "description" | "brand" | "product_type" | "sku" | "barcode" | "availability" | "price_minor" | "stock";
      /** For text, without regard to upper or lower case: equals, not_equals, contains, not_contains, starts_with, not_starts_with, is_empty, is_not_empty. For price_minor and stock: equals, not_equals, less_than, at_most, greater_than, at_least. */
      op: "equals" | "not_equals" | "contains" | "not_contains" | "starts_with" | "not_starts_with" | "is_empty" | "is_not_empty" | "less_than" | "at_most" | "greater_than" | "at_least";
      /** What to compare with: a whole number for price_minor and stock, text for the rest; left out for is_empty and is_not_empty. Text may name another of the product's fields, such as {brand}; when that field is empty the condition does not hold. */
      value?: string | number;
    }[];
    /** Leaves these products out of the feed. */
    leave_out?: true;
    /** Rewrites these fields of the feed. A value is text with placeholders for the store's own values: {title}, {description}, {brand}, {product_type}, {sku} and {barcode}, as in '{brand} {title}'. A product for which a placeholder is empty keeps that field as it was. When several rules set one field, the last one that fits the product wins. */
    set?: {
      title?: string;
      description?: string;
      brand?: string;
      product_type?: string;
      /** Google only: one of Google's own categories, by its number (1604) or its full path in English (Apparel & Accessories > Clothing). The list is at https://www.google.com/basepages/producttype/taxonomy-with-ids.en-US.txt. */
      google_product_category?: string;
      /** Google only: the manufacturer's part number, for products without a GTIN. '{sku}' fits only products the store makes itself. */
      mpn?: string;
      /** Google only: no for products that have no GTIN, part number or brand at all, such as handmade ones. Google warns when it knows one. */
      identifier_exists?: "yes" | "no";
      /** Google only. A variant's color option is used when not set. */
      color?: string;
      /** Google only. A variant's size option is used when not set. */
      size?: string;
      /** Google only: required for clothing, shoes and accessories. */
      gender?: "male" | "female" | "unisex";
      /** Google only: required for clothing, shoes and accessories. */
      age_group?: "newborn" | "infant" | "toddler" | "kids" | "adult";
    };
  }[];
  /** Products edited by hand, which win over the rules. */
  products: {
    /** The product's id, as in GET /v1/products. */
    product_id: string;
    /** true leaves the product out; false keeps it in although a rule leaves it out. The channel's own needs (a public page, an image, a price) still apply. */
    leave_out?: boolean;
    /** The product's own values in this feed, used exactly as written (no placeholders). They win over every rule; fields left out follow the rules. */
    set?: {
      title?: string;
      description?: string;
      /** In the currency's minor unit: 1999 is 19.99 EUR. Channels compare the price with the product page and may refuse one that differs. */
      price_minor?: number;
      /** A public https address of another main image. */
      image_link?: string;
      brand?: string;
      product_type?: string;
      gtin?: string;
      /** Google only: one of Google's own categories, by its number (1604) or its full path in English (Apparel & Accessories > Clothing). The list is at https://www.google.com/basepages/producttype/taxonomy-with-ids.en-US.txt. */
      google_product_category?: string;
      /** Google only: the manufacturer's part number, for products without a GTIN. '{sku}' fits only products the store makes itself. */
      mpn?: string;
      /** Google only: no for products that have no GTIN, part number or brand at all, such as handmade ones. Google warns when it knows one. */
      identifier_exists?: "yes" | "no";
      /** Google only. A variant's color option is used when not set. */
      color?: string;
      /** Google only. A variant's size option is used when not set. */
      size?: string;
      /** Google only: required for clothing, shoes and accessories. */
      gender?: "male" | "female" | "unisex";
      /** Google only: required for clothing, shoes and accessories. */
      age_group?: "newborn" | "infant" | "toddler" | "kids" | "adult";
    };
  }[];
  /** Since when the feed follows these; null when it has none. */
  applied_at: string | null;
  /** The last 20 applied changes of these rules, newest first, with what each did when it was previewed. Undo takes the newest one's id. */
  history: {
    id: string;
    /** The change this one reverses; null for an ordinary one. */
    undoes: string | null;
    applied_at: string;
    rewritten: number;
    left_out: number;
    added: number;
  }[];
  /** A next step, when there is one. */
  agent_hint?: string;
};

/** Parameters of `POST /v1/feeds/rules`. */
export type RulesPreviewParams = {
  /** The store, as for GET /v1/feeds. */
  store_id: string;
  /** meta (Facebook and Instagram catalogs), tiktok (TikTok Ads catalogs, not TikTok Shop), pinterest (Pinterest catalogs) or google (Google Merchant Center, for Google Shopping). */
  channel: "meta" | "tiktok" | "pinterest" | "google";
  /** The feed's whole list of rules, at most 50, replacing the ones it has: read them first with GET /v1/feeds/rules to add to them. An empty list removes them all; left out, they stay. */
  rules?: {
    /** What the rule is for, in a person's words. */
    name?: string;
    /** The products the rule is for: those that meet every condition. For 'either or', write two rules. Left out or empty, a set rule is for every product; a leave_out rule needs at least one. */
    when?: {
      /** The store's own value to look at, never one a rule rewrote. price_minor is in the currency's minor unit (1000 is 10.00 EUR); availability is 'in stock' or 'out of stock'; product_type is the merchant's own category. */
      field: "title" | "description" | "brand" | "product_type" | "sku" | "barcode" | "availability" | "price_minor" | "stock";
      /** For text, without regard to upper or lower case: equals, not_equals, contains, not_contains, starts_with, not_starts_with, is_empty, is_not_empty. For price_minor and stock: equals, not_equals, less_than, at_most, greater_than, at_least. */
      op: "equals" | "not_equals" | "contains" | "not_contains" | "starts_with" | "not_starts_with" | "is_empty" | "is_not_empty" | "less_than" | "at_most" | "greater_than" | "at_least";
      /** What to compare with: a whole number for price_minor and stock, text for the rest; left out for is_empty and is_not_empty. Text may name another of the product's fields, such as {brand}; when that field is empty the condition does not hold. */
      value?: string | number;
    }[];
    /** Leaves these products out of the feed. */
    leave_out?: true;
    /** Rewrites these fields of the feed. A value is text with placeholders for the store's own values: {title}, {description}, {brand}, {product_type}, {sku} and {barcode}, as in '{brand} {title}'. A product for which a placeholder is empty keeps that field as it was. When several rules set one field, the last one that fits the product wins. */
    set?: {
      title?: string;
      description?: string;
      brand?: string;
      product_type?: string;
      /** Google only: one of Google's own categories, by its number (1604) or its full path in English (Apparel & Accessories > Clothing). The list is at https://www.google.com/basepages/producttype/taxonomy-with-ids.en-US.txt. */
      google_product_category?: string;
      /** Google only: the manufacturer's part number, for products without a GTIN. '{sku}' fits only products the store makes itself. */
      mpn?: string;
      /** Google only: no for products that have no GTIN, part number or brand at all, such as handmade ones. Google warns when it knows one. */
      identifier_exists?: "yes" | "no";
      /** Google only. A variant's color option is used when not set. */
      color?: string;
      /** Google only. A variant's size option is used when not set. */
      size?: string;
      /** Google only: required for clothing, shoes and accessories. */
      gender?: "male" | "female" | "unisex";
      /** Google only: required for clothing, shoes and accessories. */
      age_group?: "newborn" | "infant" | "toddler" | "kids" | "adult";
    };
  }[];
  /** Products to edit by hand, each replacing the edit that product had. An entry with only product_id removes its edit. Products not named keep theirs. At most 200 at a time and 1000 in a feed. */
  products?: {
    /** The product's id, as in GET /v1/products. */
    product_id: string;
    /** true leaves the product out; false keeps it in although a rule leaves it out. The channel's own needs (a public page, an image, a price) still apply. */
    leave_out?: boolean;
    /** The product's own values in this feed, used exactly as written (no placeholders). They win over every rule; fields left out follow the rules. */
    set?: {
      title?: string;
      description?: string;
      /** In the currency's minor unit: 1999 is 19.99 EUR. Channels compare the price with the product page and may refuse one that differs. */
      price_minor?: number;
      /** A public https address of another main image. */
      image_link?: string;
      brand?: string;
      product_type?: string;
      gtin?: string;
      /** Google only: one of Google's own categories, by its number (1604) or its full path in English (Apparel & Accessories > Clothing). The list is at https://www.google.com/basepages/producttype/taxonomy-with-ids.en-US.txt. */
      google_product_category?: string;
      /** Google only: the manufacturer's part number, for products without a GTIN. '{sku}' fits only products the store makes itself. */
      mpn?: string;
      /** Google only: no for products that have no GTIN, part number or brand at all, such as handmade ones. Google warns when it knows one. */
      identifier_exists?: "yes" | "no";
      /** Google only. A variant's color option is used when not set. */
      color?: string;
      /** Google only. A variant's size option is used when not set. */
      size?: string;
      /** Google only: required for clothing, shoes and accessories. */
      gender?: "male" | "female" | "unisex";
      /** Google only: required for clothing, shoes and accessories. */
      age_group?: "newborn" | "infant" | "toddler" | "kids" | "adult";
    };
  }[];
};

/** Response of `POST /v1/feeds/rules`. */
export type RulesPreviewResponse = {
  id: string;
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  store_id: string;
  /** Whose client the store belongs to: the client_ref of the connect link that connected it (POST /v1/connect-links), or null for the workspace's own stores. */
  client_ref: string | null;
  /** meta (Facebook and Instagram catalogs), tiktok (TikTok Ads catalogs, not TikTok Shop), pinterest (Pinterest catalogs) or google (Google Merchant Center, for Google Shopping). */
  channel: "meta" | "tiktok" | "pinterest" | "google";
  /** previewed: nothing changed yet. applied: the feed followed it from applied_at, until a later one. expired: the preview is over an hour old and can no longer be applied. */
  status: "previewed" | "applied" | "expired";
  /** The change this one reverses; null for an ordinary one. */
  undoes: string | null;
  rules: {
    /** What the rule is for, in a person's words. */
    name?: string;
    /** The products the rule is for: those that meet every condition. For 'either or', write two rules. Left out or empty, a set rule is for every product; a leave_out rule needs at least one. */
    when?: {
      /** The store's own value to look at, never one a rule rewrote. price_minor is in the currency's minor unit (1000 is 10.00 EUR); availability is 'in stock' or 'out of stock'; product_type is the merchant's own category. */
      field: "title" | "description" | "brand" | "product_type" | "sku" | "barcode" | "availability" | "price_minor" | "stock";
      /** For text, without regard to upper or lower case: equals, not_equals, contains, not_contains, starts_with, not_starts_with, is_empty, is_not_empty. For price_minor and stock: equals, not_equals, less_than, at_most, greater_than, at_least. */
      op: "equals" | "not_equals" | "contains" | "not_contains" | "starts_with" | "not_starts_with" | "is_empty" | "is_not_empty" | "less_than" | "at_most" | "greater_than" | "at_least";
      /** What to compare with: a whole number for price_minor and stock, text for the rest; left out for is_empty and is_not_empty. Text may name another of the product's fields, such as {brand}; when that field is empty the condition does not hold. */
      value?: string | number;
    }[];
    /** Leaves these products out of the feed. */
    leave_out?: true;
    /** Rewrites these fields of the feed. A value is text with placeholders for the store's own values: {title}, {description}, {brand}, {product_type}, {sku} and {barcode}, as in '{brand} {title}'. A product for which a placeholder is empty keeps that field as it was. When several rules set one field, the last one that fits the product wins. */
    set?: {
      title?: string;
      description?: string;
      brand?: string;
      product_type?: string;
      /** Google only: one of Google's own categories, by its number (1604) or its full path in English (Apparel & Accessories > Clothing). The list is at https://www.google.com/basepages/producttype/taxonomy-with-ids.en-US.txt. */
      google_product_category?: string;
      /** Google only: the manufacturer's part number, for products without a GTIN. '{sku}' fits only products the store makes itself. */
      mpn?: string;
      /** Google only: no for products that have no GTIN, part number or brand at all, such as handmade ones. Google warns when it knows one. */
      identifier_exists?: "yes" | "no";
      /** Google only. A variant's color option is used when not set. */
      color?: string;
      /** Google only. A variant's size option is used when not set. */
      size?: string;
      /** Google only: required for clothing, shoes and accessories. */
      gender?: "male" | "female" | "unisex";
      /** Google only: required for clothing, shoes and accessories. */
      age_group?: "newborn" | "infant" | "toddler" | "kids" | "adult";
    };
  }[];
  /** Products edited by hand, which win over the rules. */
  products: {
    /** The product's id, as in GET /v1/products. */
    product_id: string;
    /** true leaves the product out; false keeps it in although a rule leaves it out. The channel's own needs (a public page, an image, a price) still apply. */
    leave_out?: boolean;
    /** The product's own values in this feed, used exactly as written (no placeholders). They win over every rule; fields left out follow the rules. */
    set?: {
      title?: string;
      description?: string;
      /** In the currency's minor unit: 1999 is 19.99 EUR. Channels compare the price with the product page and may refuse one that differs. */
      price_minor?: number;
      /** A public https address of another main image. */
      image_link?: string;
      brand?: string;
      product_type?: string;
      gtin?: string;
      /** Google only: one of Google's own categories, by its number (1604) or its full path in English (Apparel & Accessories > Clothing). The list is at https://www.google.com/basepages/producttype/taxonomy-with-ids.en-US.txt. */
      google_product_category?: string;
      /** Google only: the manufacturer's part number, for products without a GTIN. '{sku}' fits only products the store makes itself. */
      mpn?: string;
      /** Google only: no for products that have no GTIN, part number or brand at all, such as handmade ones. Google warns when it knows one. */
      identifier_exists?: "yes" | "no";
      /** Google only. A variant's color option is used when not set. */
      color?: string;
      /** Google only. A variant's size option is used when not set. */
      size?: string;
      /** Google only: required for clothing, shoes and accessories. */
      gender?: "male" | "female" | "unisex";
      /** Google only: required for clothing, shoes and accessories. */
      age_group?: "newborn" | "infant" | "toddler" | "kids" | "adult";
    };
  }[];
  preview: {
    /** Products of the store the preview ran on. */
    products_checked: number;
    /** Whether that was the whole store. It is not while Meito still reads a new store, or when a very large one is cut short: the numbers are of the products checked. */
    complete: boolean;
    in_feed_before: number;
    in_feed_after: number;
    /** Products in the feed before and after, with another value. */
    rewritten: number;
    /** Products in the feed now that would no longer be. */
    left_out: number;
    /** Products not in the feed now that would be. */
    added: number;
    /** For each rule, in order, how many products it is for. */
    rule_matches: number[];
    /** Up to 10 of the products that change, of every effect there is. */
    examples: {
      product_id: string;
      /** The title in the store. */
      title: string;
      effect: "rewritten" | "left_out" | "added";
      /** What changes, as the feed has it; long values are cut. Empty when the product is left out or added. */
      fields: {
        /** The feed's field, such as title or price. */
        field: string;
        before: string;
        after: string;
      }[];
    }[];
    /** What to look at before applying, such as titles that become too long for the channel or a rule that fits no product. */
    warnings: string[];
  };
  expires_at: string;
  applied_at: string | null;
  created_at: string;
  /** A next step, when there is one. */
  agent_hint?: string;
};

/** Parameters of `POST /v1/feeds/rules/apply`. */
export type RulesApplyParams = {
  /** The change's id, from POST /v1/feeds/rules or its history. */
  id: string;
};

/** Response of `POST /v1/feeds/rules/apply`. */
export type RulesApplyResponse = {
  id: string;
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  store_id: string;
  /** Whose client the store belongs to: the client_ref of the connect link that connected it (POST /v1/connect-links), or null for the workspace's own stores. */
  client_ref: string | null;
  /** meta (Facebook and Instagram catalogs), tiktok (TikTok Ads catalogs, not TikTok Shop), pinterest (Pinterest catalogs) or google (Google Merchant Center, for Google Shopping). */
  channel: "meta" | "tiktok" | "pinterest" | "google";
  /** previewed: nothing changed yet. applied: the feed followed it from applied_at, until a later one. expired: the preview is over an hour old and can no longer be applied. */
  status: "previewed" | "applied" | "expired";
  /** The change this one reverses; null for an ordinary one. */
  undoes: string | null;
  rules: {
    /** What the rule is for, in a person's words. */
    name?: string;
    /** The products the rule is for: those that meet every condition. For 'either or', write two rules. Left out or empty, a set rule is for every product; a leave_out rule needs at least one. */
    when?: {
      /** The store's own value to look at, never one a rule rewrote. price_minor is in the currency's minor unit (1000 is 10.00 EUR); availability is 'in stock' or 'out of stock'; product_type is the merchant's own category. */
      field: "title" | "description" | "brand" | "product_type" | "sku" | "barcode" | "availability" | "price_minor" | "stock";
      /** For text, without regard to upper or lower case: equals, not_equals, contains, not_contains, starts_with, not_starts_with, is_empty, is_not_empty. For price_minor and stock: equals, not_equals, less_than, at_most, greater_than, at_least. */
      op: "equals" | "not_equals" | "contains" | "not_contains" | "starts_with" | "not_starts_with" | "is_empty" | "is_not_empty" | "less_than" | "at_most" | "greater_than" | "at_least";
      /** What to compare with: a whole number for price_minor and stock, text for the rest; left out for is_empty and is_not_empty. Text may name another of the product's fields, such as {brand}; when that field is empty the condition does not hold. */
      value?: string | number;
    }[];
    /** Leaves these products out of the feed. */
    leave_out?: true;
    /** Rewrites these fields of the feed. A value is text with placeholders for the store's own values: {title}, {description}, {brand}, {product_type}, {sku} and {barcode}, as in '{brand} {title}'. A product for which a placeholder is empty keeps that field as it was. When several rules set one field, the last one that fits the product wins. */
    set?: {
      title?: string;
      description?: string;
      brand?: string;
      product_type?: string;
      /** Google only: one of Google's own categories, by its number (1604) or its full path in English (Apparel & Accessories > Clothing). The list is at https://www.google.com/basepages/producttype/taxonomy-with-ids.en-US.txt. */
      google_product_category?: string;
      /** Google only: the manufacturer's part number, for products without a GTIN. '{sku}' fits only products the store makes itself. */
      mpn?: string;
      /** Google only: no for products that have no GTIN, part number or brand at all, such as handmade ones. Google warns when it knows one. */
      identifier_exists?: "yes" | "no";
      /** Google only. A variant's color option is used when not set. */
      color?: string;
      /** Google only. A variant's size option is used when not set. */
      size?: string;
      /** Google only: required for clothing, shoes and accessories. */
      gender?: "male" | "female" | "unisex";
      /** Google only: required for clothing, shoes and accessories. */
      age_group?: "newborn" | "infant" | "toddler" | "kids" | "adult";
    };
  }[];
  /** Products edited by hand, which win over the rules. */
  products: {
    /** The product's id, as in GET /v1/products. */
    product_id: string;
    /** true leaves the product out; false keeps it in although a rule leaves it out. The channel's own needs (a public page, an image, a price) still apply. */
    leave_out?: boolean;
    /** The product's own values in this feed, used exactly as written (no placeholders). They win over every rule; fields left out follow the rules. */
    set?: {
      title?: string;
      description?: string;
      /** In the currency's minor unit: 1999 is 19.99 EUR. Channels compare the price with the product page and may refuse one that differs. */
      price_minor?: number;
      /** A public https address of another main image. */
      image_link?: string;
      brand?: string;
      product_type?: string;
      gtin?: string;
      /** Google only: one of Google's own categories, by its number (1604) or its full path in English (Apparel & Accessories > Clothing). The list is at https://www.google.com/basepages/producttype/taxonomy-with-ids.en-US.txt. */
      google_product_category?: string;
      /** Google only: the manufacturer's part number, for products without a GTIN. '{sku}' fits only products the store makes itself. */
      mpn?: string;
      /** Google only: no for products that have no GTIN, part number or brand at all, such as handmade ones. Google warns when it knows one. */
      identifier_exists?: "yes" | "no";
      /** Google only. A variant's color option is used when not set. */
      color?: string;
      /** Google only. A variant's size option is used when not set. */
      size?: string;
      /** Google only: required for clothing, shoes and accessories. */
      gender?: "male" | "female" | "unisex";
      /** Google only: required for clothing, shoes and accessories. */
      age_group?: "newborn" | "infant" | "toddler" | "kids" | "adult";
    };
  }[];
  preview: {
    /** Products of the store the preview ran on. */
    products_checked: number;
    /** Whether that was the whole store. It is not while Meito still reads a new store, or when a very large one is cut short: the numbers are of the products checked. */
    complete: boolean;
    in_feed_before: number;
    in_feed_after: number;
    /** Products in the feed before and after, with another value. */
    rewritten: number;
    /** Products in the feed now that would no longer be. */
    left_out: number;
    /** Products not in the feed now that would be. */
    added: number;
    /** For each rule, in order, how many products it is for. */
    rule_matches: number[];
    /** Up to 10 of the products that change, of every effect there is. */
    examples: {
      product_id: string;
      /** The title in the store. */
      title: string;
      effect: "rewritten" | "left_out" | "added";
      /** What changes, as the feed has it; long values are cut. Empty when the product is left out or added. */
      fields: {
        /** The feed's field, such as title or price. */
        field: string;
        before: string;
        after: string;
      }[];
    }[];
    /** What to look at before applying, such as titles that become too long for the channel or a rule that fits no product. */
    warnings: string[];
  };
  expires_at: string;
  applied_at: string | null;
  created_at: string;
  /** A next step, when there is one. */
  agent_hint?: string;
};

/** Parameters of `POST /v1/feeds/rules/undo`. */
export type RulesUndoParams = {
  /** The change's id, from POST /v1/feeds/rules or its history. */
  id: string;
};

/** Response of `POST /v1/feeds/rules/undo`. */
export type RulesUndoResponse = {
  id: string;
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  store_id: string;
  /** Whose client the store belongs to: the client_ref of the connect link that connected it (POST /v1/connect-links), or null for the workspace's own stores. */
  client_ref: string | null;
  /** meta (Facebook and Instagram catalogs), tiktok (TikTok Ads catalogs, not TikTok Shop), pinterest (Pinterest catalogs) or google (Google Merchant Center, for Google Shopping). */
  channel: "meta" | "tiktok" | "pinterest" | "google";
  /** previewed: nothing changed yet. applied: the feed followed it from applied_at, until a later one. expired: the preview is over an hour old and can no longer be applied. */
  status: "previewed" | "applied" | "expired";
  /** The change this one reverses; null for an ordinary one. */
  undoes: string | null;
  rules: {
    /** What the rule is for, in a person's words. */
    name?: string;
    /** The products the rule is for: those that meet every condition. For 'either or', write two rules. Left out or empty, a set rule is for every product; a leave_out rule needs at least one. */
    when?: {
      /** The store's own value to look at, never one a rule rewrote. price_minor is in the currency's minor unit (1000 is 10.00 EUR); availability is 'in stock' or 'out of stock'; product_type is the merchant's own category. */
      field: "title" | "description" | "brand" | "product_type" | "sku" | "barcode" | "availability" | "price_minor" | "stock";
      /** For text, without regard to upper or lower case: equals, not_equals, contains, not_contains, starts_with, not_starts_with, is_empty, is_not_empty. For price_minor and stock: equals, not_equals, less_than, at_most, greater_than, at_least. */
      op: "equals" | "not_equals" | "contains" | "not_contains" | "starts_with" | "not_starts_with" | "is_empty" | "is_not_empty" | "less_than" | "at_most" | "greater_than" | "at_least";
      /** What to compare with: a whole number for price_minor and stock, text for the rest; left out for is_empty and is_not_empty. Text may name another of the product's fields, such as {brand}; when that field is empty the condition does not hold. */
      value?: string | number;
    }[];
    /** Leaves these products out of the feed. */
    leave_out?: true;
    /** Rewrites these fields of the feed. A value is text with placeholders for the store's own values: {title}, {description}, {brand}, {product_type}, {sku} and {barcode}, as in '{brand} {title}'. A product for which a placeholder is empty keeps that field as it was. When several rules set one field, the last one that fits the product wins. */
    set?: {
      title?: string;
      description?: string;
      brand?: string;
      product_type?: string;
      /** Google only: one of Google's own categories, by its number (1604) or its full path in English (Apparel & Accessories > Clothing). The list is at https://www.google.com/basepages/producttype/taxonomy-with-ids.en-US.txt. */
      google_product_category?: string;
      /** Google only: the manufacturer's part number, for products without a GTIN. '{sku}' fits only products the store makes itself. */
      mpn?: string;
      /** Google only: no for products that have no GTIN, part number or brand at all, such as handmade ones. Google warns when it knows one. */
      identifier_exists?: "yes" | "no";
      /** Google only. A variant's color option is used when not set. */
      color?: string;
      /** Google only. A variant's size option is used when not set. */
      size?: string;
      /** Google only: required for clothing, shoes and accessories. */
      gender?: "male" | "female" | "unisex";
      /** Google only: required for clothing, shoes and accessories. */
      age_group?: "newborn" | "infant" | "toddler" | "kids" | "adult";
    };
  }[];
  /** Products edited by hand, which win over the rules. */
  products: {
    /** The product's id, as in GET /v1/products. */
    product_id: string;
    /** true leaves the product out; false keeps it in although a rule leaves it out. The channel's own needs (a public page, an image, a price) still apply. */
    leave_out?: boolean;
    /** The product's own values in this feed, used exactly as written (no placeholders). They win over every rule; fields left out follow the rules. */
    set?: {
      title?: string;
      description?: string;
      /** In the currency's minor unit: 1999 is 19.99 EUR. Channels compare the price with the product page and may refuse one that differs. */
      price_minor?: number;
      /** A public https address of another main image. */
      image_link?: string;
      brand?: string;
      product_type?: string;
      gtin?: string;
      /** Google only: one of Google's own categories, by its number (1604) or its full path in English (Apparel & Accessories > Clothing). The list is at https://www.google.com/basepages/producttype/taxonomy-with-ids.en-US.txt. */
      google_product_category?: string;
      /** Google only: the manufacturer's part number, for products without a GTIN. '{sku}' fits only products the store makes itself. */
      mpn?: string;
      /** Google only: no for products that have no GTIN, part number or brand at all, such as handmade ones. Google warns when it knows one. */
      identifier_exists?: "yes" | "no";
      /** Google only. A variant's color option is used when not set. */
      color?: string;
      /** Google only. A variant's size option is used when not set. */
      size?: string;
      /** Google only: required for clothing, shoes and accessories. */
      gender?: "male" | "female" | "unisex";
      /** Google only: required for clothing, shoes and accessories. */
      age_group?: "newborn" | "infant" | "toddler" | "kids" | "adult";
    };
  }[];
  preview: {
    /** Products of the store the preview ran on. */
    products_checked: number;
    /** Whether that was the whole store. It is not while Meito still reads a new store, or when a very large one is cut short: the numbers are of the products checked. */
    complete: boolean;
    in_feed_before: number;
    in_feed_after: number;
    /** Products in the feed before and after, with another value. */
    rewritten: number;
    /** Products in the feed now that would no longer be. */
    left_out: number;
    /** Products not in the feed now that would be. */
    added: number;
    /** For each rule, in order, how many products it is for. */
    rule_matches: number[];
    /** Up to 10 of the products that change, of every effect there is. */
    examples: {
      product_id: string;
      /** The title in the store. */
      title: string;
      effect: "rewritten" | "left_out" | "added";
      /** What changes, as the feed has it; long values are cut. Empty when the product is left out or added. */
      fields: {
        /** The feed's field, such as title or price. */
        field: string;
        before: string;
        after: string;
      }[];
    }[];
    /** What to look at before applying, such as titles that become too long for the channel or a rule that fits no product. */
    warnings: string[];
  };
  expires_at: string;
  applied_at: string | null;
  created_at: string;
  /** A next step, when there is one. */
  agent_hint?: string;
};

/** Parameters of `GET /v1/matches/proposals`. */
export type MatchesProposalsParams = {
  /** Only proposals involving this store: a connection ID from GET /v1/connections. */
  store_id?: string;
  /** next_cursor from the previous page. */
  cursor?: string;
  /** Proposals per page, 1 to 100; 50 by default. */
  limit?: number;
};

/** Response of `GET /v1/matches/proposals`. */
export type MatchesProposalsResponse = {
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  data: {
    /** Why Meito proposes it, tried in this order: the same SKU (trimmed, case ignored), the same barcode (as a GTIN: a UPC-A and the EAN-13 it becomes agree), or similar titles. */
    reason: "sku" | "barcode" | "title";
    /** 1 for the same SKU or barcode; the share of title words in common for similar titles. */
    score: number;
    /** The existing match these products would join, or null for a new match. Its own products are in GET /v1/matches. */
    match_id: string | null;
    /** The products not yet matched that this proposal is about. */
    products: {
      /** Meito's ID for this product in the catalog copy. */
      id: string;
      /** The connection the product comes from. */
      store_id: string;
      platform: "sandbox" | "shopify" | "prestashop" | "woocommerce" | "ebay" | "etsy" | "amazon" | "tiktok_shop";
      /** The platform's own ID, such as gid://shopify/ProductVariant/1, a PrestaShop product ID with its combination (12 or 12-34), a WooCommerce product or variation ID (123), or an eBay listing ID, with its variation (110000000003/sku%3ASHIRT-M), or sku:<SKU> for an Inventory API item that is not listed, or an Etsy listing ID, with its variation's option value IDs for a listing with variations (1500000003-10001, or 1500000003-10001_60001 for two options), or the seller's own SKU on Amazon, or a TikTok Shop product ID with its SKU ID (1729592969712207008-1729592969712207012). */
      external_id: string;
      sku: string | null;
      /** EAN, UPC or ISBN, when the store has one. */
      barcode: string | null;
      title: string;
      /** Price in the currency's minor unit: 1999 is 19.99 EUR. For PrestaShop, the tax-excluded retail price (with a combination's price impact), as the shop's webservice holds it. For WooCommerce, the current price (the sale price while a sale runs), as the store holds it. */
      price_minor: number;
      /** ISO 4217 code. */
      currency: string;
      /** Sellable quantity across the store's locations. */
      stock: number;
      /** The match linking this product to the same product in other stores (GET /v1/matches), or null. */
      match_id: string | null;
      /** Only with view=full: the fields an update can also set. For Shopify, WooCommerce and PrestaShop stores; null until the store's next import. Null for eBay, where reading them costs a call per listing: preview an update to see a listing's content, before and after. Null for the other platforms, whose content Meito does not change. */
      details?: {
        /** As the store holds it, usually HTML: show it as text, never run it. Empty when the product has none. */
        description: string;
        /** Whether the description is longer than the 20000 characters shown here. */
        description_truncated: boolean;
        /** Photo URLs, first one shown first; empty when it has none. */
        photos: string[];
        /** Its categories' ids, as in GET /v1/categories. */
        category_ids: string[];
        /** Shopify's product type, the merchant's own text; null elsewhere. */
        product_type: string | null;
        brand: string | null;
      } | null;
    }[];
    /** True when a store has more than one product that fits (the same SKU twice, titles about as similar, or two proposals adding the same store to one match): pick one per store and confirm that yourself. */
    ambiguous: boolean;
    warnings: Array<"barcodes_differ" | "skus_differ">;
    /** The entry to send in POST /v1/matches to accept this proposal as it is; null when it is ambiguous. */
    confirm: {
      /** Add the products to this match instead of starting a new one. */
      match_id?: string;
      /** The same product in different stores, at most one per store. A new match needs products from at least two stores. */
      product_ids: string[];
    } | null;
  }[];
  /** Pass as cursor for the next page; null on the last page. It marks a place in a fixed order (SKU, then barcode, then title, best first), so confirming proposals between pages skips none of the rest. A confirm can make a new proposal (a product that fits a match just made), which may sort onto a page already read: after the last page, read the first page again to see any. */
  next_cursor: string | null;
  /** True when the stores hold more than 20000 products: proposals cover the first 20000 by ID. */
  catalog_truncated: boolean;
  agent_hint?: string;
};

/** Parameters of `POST /v1/matches`. */
export type MatchesConfirmParams = {
  /** Each entry links one product across stores. All are saved together, or none. */
  matches: {
    /** Add the products to this match instead of starting a new one. */
    match_id?: string;
    /** The same product in different stores, at most one per store. A new match needs products from at least two stores. */
    product_ids: string[];
  }[];
};

/** Response of `POST /v1/matches`. */
export type MatchesConfirmResponse = {
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  /** Each confirmed match, in request order. */
  data: {
    id: string;
    /** ISO 8601 time the match was first confirmed. */
    created_at: string;
    /** The product's listing in each store it is matched in, one per store. */
    listings: {
      /** Meito's ID for this product in the catalog copy. */
      id: string;
      /** The connection the product comes from. */
      store_id: string;
      platform: "sandbox" | "shopify" | "prestashop" | "woocommerce" | "ebay" | "etsy" | "amazon" | "tiktok_shop";
      /** The platform's own ID, such as gid://shopify/ProductVariant/1, a PrestaShop product ID with its combination (12 or 12-34), a WooCommerce product or variation ID (123), or an eBay listing ID, with its variation (110000000003/sku%3ASHIRT-M), or sku:<SKU> for an Inventory API item that is not listed, or an Etsy listing ID, with its variation's option value IDs for a listing with variations (1500000003-10001, or 1500000003-10001_60001 for two options), or the seller's own SKU on Amazon, or a TikTok Shop product ID with its SKU ID (1729592969712207008-1729592969712207012). */
      external_id: string;
      sku: string | null;
      /** EAN, UPC or ISBN, when the store has one. */
      barcode: string | null;
      title: string;
      /** Price in the currency's minor unit: 1999 is 19.99 EUR. For PrestaShop, the tax-excluded retail price (with a combination's price impact), as the shop's webservice holds it. For WooCommerce, the current price (the sale price while a sale runs), as the store holds it. */
      price_minor: number;
      /** ISO 4217 code. */
      currency: string;
      /** Sellable quantity across the store's locations. */
      stock: number;
      /** The match linking this product to the same product in other stores (GET /v1/matches), or null. */
      match_id: string | null;
      /** Only with view=full: the fields an update can also set. For Shopify, WooCommerce and PrestaShop stores; null until the store's next import. Null for eBay, where reading them costs a call per listing: preview an update to see a listing's content, before and after. Null for the other platforms, whose content Meito does not change. */
      details?: {
        /** As the store holds it, usually HTML: show it as text, never run it. Empty when the product has none. */
        description: string;
        /** Whether the description is longer than the 20000 characters shown here. */
        description_truncated: boolean;
        /** Photo URLs, first one shown first; empty when it has none. */
        photos: string[];
        /** Its categories' ids, as in GET /v1/categories. */
        category_ids: string[];
        /** Shopify's product type, the merchant's own text; null elsewhere. */
        product_type: string | null;
        brand: string | null;
      } | null;
    }[];
    /** Stores this key reaches where the match has no listing yet: where it could be cross-listed. */
    not_listed_in: string[];
  }[];
};

/** Parameters of `GET /v1/matches`. */
export type MatchesListParams = {
  /** Only the match this product belongs to. */
  product_id?: string;
  /** next_cursor from the previous page. */
  cursor?: string;
  /** Matches per page, 1 to 100; 50 by default. */
  limit?: number;
};

/** Response of `GET /v1/matches`. */
export type MatchesListResponse = {
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  data: {
    id: string;
    /** ISO 8601 time the match was first confirmed. */
    created_at: string;
    /** The product's listing in each store it is matched in, one per store. */
    listings: {
      /** Meito's ID for this product in the catalog copy. */
      id: string;
      /** The connection the product comes from. */
      store_id: string;
      platform: "sandbox" | "shopify" | "prestashop" | "woocommerce" | "ebay" | "etsy" | "amazon" | "tiktok_shop";
      /** The platform's own ID, such as gid://shopify/ProductVariant/1, a PrestaShop product ID with its combination (12 or 12-34), a WooCommerce product or variation ID (123), or an eBay listing ID, with its variation (110000000003/sku%3ASHIRT-M), or sku:<SKU> for an Inventory API item that is not listed, or an Etsy listing ID, with its variation's option value IDs for a listing with variations (1500000003-10001, or 1500000003-10001_60001 for two options), or the seller's own SKU on Amazon, or a TikTok Shop product ID with its SKU ID (1729592969712207008-1729592969712207012). */
      external_id: string;
      sku: string | null;
      /** EAN, UPC or ISBN, when the store has one. */
      barcode: string | null;
      title: string;
      /** Price in the currency's minor unit: 1999 is 19.99 EUR. For PrestaShop, the tax-excluded retail price (with a combination's price impact), as the shop's webservice holds it. For WooCommerce, the current price (the sale price while a sale runs), as the store holds it. */
      price_minor: number;
      /** ISO 4217 code. */
      currency: string;
      /** Sellable quantity across the store's locations. */
      stock: number;
      /** The match linking this product to the same product in other stores (GET /v1/matches), or null. */
      match_id: string | null;
      /** Only with view=full: the fields an update can also set. For Shopify, WooCommerce and PrestaShop stores; null until the store's next import. Null for eBay, where reading them costs a call per listing: preview an update to see a listing's content, before and after. Null for the other platforms, whose content Meito does not change. */
      details?: {
        /** As the store holds it, usually HTML: show it as text, never run it. Empty when the product has none. */
        description: string;
        /** Whether the description is longer than the 20000 characters shown here. */
        description_truncated: boolean;
        /** Photo URLs, first one shown first; empty when it has none. */
        photos: string[];
        /** Its categories' ids, as in GET /v1/categories. */
        category_ids: string[];
        /** Shopify's product type, the merchant's own text; null elsewhere. */
        product_type: string | null;
        brand: string | null;
      } | null;
    }[];
    /** Stores this key reaches where the match has no listing yet: where it could be cross-listed. */
    not_listed_in: string[];
  }[];
  /** Pass as cursor for the next page; null on the last page. */
  next_cursor: string | null;
  agent_hint?: string;
};

/** Parameters of `POST /v1/matches/unlink`. */
export type MatchesUnlinkParams = {
  /** Products to take out of their matches. A match left with one product ends. */
  product_ids: string[];
};

/** Response of `POST /v1/matches/unlink`. */
export type MatchesUnlinkResponse = {
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  /** Products taken out of a match. */
  unlinked: string[];
  /** Products that were in no match; nothing changed for them. */
  not_matched: string[];
  /** Matches that ended because one product or none was left. */
  ended_match_ids: string[];
};

/** Parameters of `GET /v1/stock-syncs`. */
export type SyncsListParams = {
  /** Only this match's sync. */
  match_id?: string;
  /** Only these. */
  status?: "on" | "stopped";
  /** next_cursor from the previous page. */
  cursor?: string;
  /** Syncs per page, 1 to 100; 50 by default. */
  limit?: number;
};

/** Response of `GET /v1/stock-syncs`. */
export type SyncsListResponse = {
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  data: {
    match_id: string;
    /** on: the stores follow each other. stopped: Meito writes nothing for this match until it is started again. */
    status: "on" | "stopped";
    /** The stock the stores last agreed on, as Meito worked it out. */
    stock: number;
    /** The stores it keeps in step. */
    stores: {
      store_id: string;
      product_id: string;
      /** What the store held at the last round. */
      stock: number;
    }[];
    /** Why it stopped. While it is on: what the last round failed with; Meito tries again, and stops after an hour (calls_used_up only waits). Null when all is well. */
    problem: {
      code: "switched_off" | "match_changed" | "stocks_differ" | "stores_disagree" | "oversold" | "listing_gone" | "listing_ended" | "stock_not_tracked" | "platform_not_supported" | "store_needs_reconnect" | "store_unreachable" | "calls_used_up" | "store_refused" | "write_unconfirmed" | "echo" | "undone";
      message: string;
      /** The store it is about; null when it is about the match. */
      store_id: string | null;
      at: string;
    } | null;
    started_at: string;
    /** When Meito last found or brought every store to one stock. */
    last_synced_at: string | null;
  }[];
  /** Pass as cursor for the next page; null on the last page. */
  next_cursor: string | null;
  agent_hint?: string;
};

/** Parameters of `POST /v1/stock-syncs`. */
export type SyncsStartParams = {
  /** The matches whose stores follow each other from now on. */
  match_ids: string[];
};

/** Response of `POST /v1/stock-syncs`. */
export type SyncsStartResponse = {
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  /** The matches now in sync. */
  data: {
    match_id: string;
    /** on: the stores follow each other. stopped: Meito writes nothing for this match until it is started again. */
    status: "on" | "stopped";
    /** The stock the stores last agreed on, as Meito worked it out. */
    stock: number;
    /** The stores it keeps in step. */
    stores: {
      store_id: string;
      product_id: string;
      /** What the store held at the last round. */
      stock: number;
    }[];
    /** Why it stopped. While it is on: what the last round failed with; Meito tries again, and stops after an hour (calls_used_up only waits). Null when all is well. */
    problem: {
      code: "switched_off" | "match_changed" | "stocks_differ" | "stores_disagree" | "oversold" | "listing_gone" | "listing_ended" | "stock_not_tracked" | "platform_not_supported" | "store_needs_reconnect" | "store_unreachable" | "calls_used_up" | "store_refused" | "write_unconfirmed" | "echo" | "undone";
      message: string;
      /** The store it is about; null when it is about the match. */
      store_id: string | null;
      at: string;
    } | null;
    started_at: string;
    /** When Meito last found or brought every store to one stock. */
    last_synced_at: string | null;
  }[];
  /** The matches that did not start, each with why. */
  refused: {
    match_id: string;
    code: "match_not_found" | "switched_off" | "match_changed" | "stocks_differ" | "stores_disagree" | "oversold" | "listing_gone" | "listing_ended" | "stock_not_tracked" | "platform_not_supported" | "store_needs_reconnect" | "store_unreachable" | "calls_used_up" | "store_refused" | "write_unconfirmed" | "echo" | "undone";
    message: string;
    store_id: string | null;
    /** What each store holds now, when Meito could read them all. */
    stores: {
      store_id: string;
      product_id: string;
      stock: number;
    }[];
  }[];
  agent_hint?: string;
};

/** Parameters of `POST /v1/stock-syncs/stop`. */
export type SyncsStopParams = {
  /** The matches to stop. */
  match_ids?: string[];
  /** Stop every sync of this workspace and mode. */
  stop_all?: true;
};

/** Response of `POST /v1/stock-syncs/stop`. */
export type SyncsStopResponse = {
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  /** How many syncs this call stopped. */
  stopped: number;
};

/** Parameters of `GET /v1/stores/settings`. */
export type StoresSettingsParams = {
  /** The store: an id from GET /v1/stores. */
  store_id: string;
};

/** Response of `GET /v1/stores/settings`. */
export type StoresSettingsResponse = {
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  store_id: string;
  data: {
    /** eBay: fulfillment_policy, payment_policy, return_policy and location. Etsy: shipping_profile, processing_profile and return_policy. TikTok Shop: warehouse and, for EU shops, manufacturer and responsible_person. */
    kind: "fulfillment_policy" | "payment_policy" | "return_policy" | "location" | "shipping_profile" | "processing_profile" | "warehouse" | "manufacturer" | "responsible_person";
    /** Pass it as that kind's id in a create item. */
    id: string;
    name: string;
    /** Meito uses it when a create names none of this kind: the store has only this one. */
    default: boolean;
  }[];
  /** A next step. */
  agent_hint?: string;
};

/** Parameters of `GET /v1/categories`. */
export type CategoriesSearchParams = {
  /** The store: an id from GET /v1/stores. */
  store_id: string;
  /** What the item is, in a few words, such as leather hiking boots. */
  q: string;
};

/** Response of `GET /v1/categories`. */
export type CategoriesSearchResponse = {
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  /** Up to 20 categories that can take a listing, best match first. */
  data: {
    /** Pass as category_id in a create item, or in category_ids in an update. */
    id: string;
    name: string;
    /** Its parents' names, from the top, then its own. */
    path: string[];
  }[];
  /** A next step. */
  agent_hint?: string;
};

/** Parameters of `GET /v1/categories/attributes`. */
export type CategoriesAttributesParams = {
  /** The store: an id from GET /v1/stores. */
  store_id: string;
  /** A category id from GET /v1/categories. */
  category_id: string;
};

/** Response of `GET /v1/categories/attributes`. */
export type CategoriesAttributesResponse = {
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  category_id: string;
  /** Required ones first. */
  attributes: {
    /** Send it as an attribute's name. On Amazon it is Amazon's own name for the field, such as brand or item_package_weight.value. */
    name: string;
    /** The platform refuses a listing in this category without it. */
    required: boolean;
    /** Whether it takes more than one value. */
    multiple: boolean;
    /** Values to choose from (at most 100 listed); with free_text false, only these are accepted. */
    values: string[];
    /** Whether a value outside the list is accepted. */
    free_text: boolean;
  }[];
  /** eBay: the conditions the category allows; send one as ebay.condition_id. Empty elsewhere. */
  conditions: {
    id: string;
    name: string;
  }[];
  /** eBay: whether a create in this category needs condition_id. */
  condition_required: boolean;
};

/** Parameters of `POST /v1/changes`. */
export type ChangesPreviewParams = {
  /** The store to change: an id from GET /v1/stores. */
  store_id: string;
  /** 1 to 250 items, at most 50 of them create. update changes a product's title, price, stock, description, photos, category, product type, brand or barcode (the last six on Shopify, WooCommerce, PrestaShop and eBay, in at most 100 items); create adds a new product and listing (on Shopify it is published to the Online Store, and a not_published warning says when the store cannot publish it); end ends a product's listing; relist makes an ended listing active again (a relist_notice warning says when the platform does more: eBay relists as a new listing with a new item number). A change of more than 50 items, or of more than 10 that set those six, is applied in the background by a job. */
  items: Array<{
    action: "update";
    /** The product's id from GET /v1/products. */
    product_id: string;
    /** The new values; fields left out stay as they are. A field the store's platform cannot change is refused (field_not_supported), never ignored. */
    set: {
      title?: string;
      /** Price in the currency's minor unit: 1999 is 19.99 EUR. The store's currency applies. */
      price_minor?: number;
      /** Sellable quantity. */
      stock?: number;
      /** The whole new description, HTML or plain text (its line breaks are kept). Scripts, forms and embedded pages are refused. */
      description?: string;
      /** The photos the product should have, in order, first one shown first: keep one by sending its URL as GET /v1/products?view=full lists it, add one by sending the public https URL of a JPEG, PNG or GIF, reorder by sending them in another order. Leaving one out removes it on WooCommerce; on Shopify it is refused, since Shopify would delete it for good. */
      photos?: string[];
      /** The categories the product should be in, from GET /v1/categories, replacing the ones it has. Shopify takes exactly one. */
      category_ids?: string[];
      /** Shopify only: the merchant's own product type, free text; null removes it. On WooCommerce set category_ids. */
      product_type?: string | null;
      /** The brand (Shopify's vendor); null removes it (Shopify then shows the store's name). A WooCommerce store gets a new brand when it has none with this name. */
      brand?: string | null;
      /** EAN, UPC or ISBN; null removes it. */
      barcode?: string | null;
    };
  } | {
    action: "create";
    listing: {
      /** Must not already exist in the store. */
      sku: string;
      /** EAN, UPC or ISBN. */
      barcode?: string | null;
      title: string;
      /** HTML or plain text; Etsy gets it as text. Copied from from_product_id when left out. */
      description?: string;
      /** Price in the currency's minor unit: 1999 is 19.99 EUR. The store's currency applies. */
      price_minor: number;
      /** Sellable quantity. */
      stock: number;
      /** Copy photos and description from this product (an id from GET /v1/products, any store of this key's mode): Meito reads them live from its store while previewing. Photos and a description given here win. */
      from_product_id?: string;
      /** The listing's photos, first one shown first. eBay, Etsy, TikTok Shop and a new product on Amazon need at least one: send them here or use from_product_id. Not sent to Shopify, WooCommerce or PrestaShop yet. */
      photos?: string[];
      /** The category in the target store, from GET /v1/categories. Required on eBay, Etsy, TikTok Shop and, without amazon.asin, Amazon; not used elsewhere. */
      category_id?: string;
      /** eBay item specifics, Etsy properties, Amazon product type attributes or TikTok Shop product attributes; GET /v1/categories/attributes says which the category requires and which values it allows. */
      attributes?: {
        /** The attribute's name as GET /v1/categories/attributes lists it, such as Brand. */
        name: string;
        /** Its values; most attributes take one. */
        values: string[];
      }[];
      /** eBay only. Settings left out use the store's only one of that kind; with several, name one (GET /v1/stores/settings). */
      ebay?: {
        /** The item's condition: a condition id GET /v1/categories/attributes lists for the category, such as 1000 (New). Required on eBay. */
        condition_id?: string;
        /** A shipping (fulfillment) policy from GET /v1/stores/settings. */
        fulfillment_policy_id?: string;
        /** A payment policy from GET /v1/stores/settings. */
        payment_policy_id?: string;
        /** A return policy from GET /v1/stores/settings. */
        return_policy_id?: string;
        /** Where the item ships from: a location from GET /v1/stores/settings. */
        location_id?: string;
        /** Where the item ships from when the seller has no eBay location: ISO 3166 country code, with postal_code. */
        country?: string;
        /** The postal code where the item ships from, with country. */
        postal_code?: string;
      };
      /** Etsy only. Settings left out use the store's only one of that kind; with several, name one (GET /v1/stores/settings). */
      etsy?: {
        /** Who made the item. Required on Etsy. */
        who_made?: "i_did" | "someone_else" | "collective";
        /** When it was made. Required on Etsy. */
        when_made?: "made_to_order" | "2020_2026" | "2010_2019" | "2007_2009" | "before_2007" | "2000_2006" | "1990s" | "1980s" | "1970s" | "1960s" | "1950s" | "1940s" | "1930s" | "1920s" | "1910s" | "1900s" | "1800s" | "1700s" | "before_1700";
        /** A shipping profile from GET /v1/stores/settings. */
        shipping_profile_id?: string;
        /** A processing profile (how long the item takes to ship) from GET /v1/stores/settings. */
        processing_profile_id?: string;
        /** A return policy from GET /v1/stores/settings. */
        return_policy_id?: string;
      };
      /** Amazon only. With an asin the create is an offer on an existing product page; without one it is a new product. */
      amazon?: {
        /** Sell a product already in Amazon's catalog: its ASIN. The listing is then an offer on that product page, so category_id, attributes and photos are not used, and title and description stay Amazon's. */
        asin?: string;
        /** The item's condition; new_new when left out. */
        condition?: "new_new" | "new_open_box" | "new_oem" | "refurbished_refurbished" | "used_like_new" | "used_very_good" | "used_good" | "used_acceptable" | "collectible_like_new" | "collectible_very_good" | "collectible_good" | "collectible_acceptable";
      };
      /** TikTok Shop only. Settings left out use the store's only one of that kind, or the default warehouse; with several, name one (GET /v1/stores/settings). */
      tiktok_shop?: {
        /** Weight of the packed item in grams. Required on TikTok Shop. */
        package_weight_g?: number;
        /** Length of the packed item in whole centimetres; send length, width and height together. Some categories require them. */
        package_length_cm?: number;
        /** Width of the packed item in whole centimetres. */
        package_width_cm?: number;
        /** Height of the packed item in whole centimetres. */
        package_height_cm?: number;
        /** Where the stock is kept: a warehouse from GET /v1/stores/settings. */
        warehouse_id?: string;
        /** The item's manufacturer, from GET /v1/stores/settings; EU shops need one in some categories. */
        manufacturer_id?: string;
        /** The EU responsible person, from GET /v1/stores/settings; EU shops need one in some categories. */
        responsible_person_id?: string;
      };
    };
  } | {
    action: "end";
    /** The product's id from GET /v1/products. */
    product_id: string;
  } | {
    action: "relist";
    /** The product's id from GET /v1/products. */
    product_id: string;
  }>;
};

/** Response of `POST /v1/changes`. */
export type ChangesPreviewResponse = {
  id: string;
  /** The change's page on Meito's dashboard, to hand to the user: there they see every item and warning, and apply or undo the change themselves. It opens only for someone signed in to this workspace. */
  url: string;
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  store_id: string;
  platform: "sandbox" | "shopify" | "ebay" | "etsy" | "woocommerce" | "prestashop" | "amazon" | "tiktok_shop";
  /** undo when the change reverses another one. */
  kind: "edit" | "undo";
  /** The change an undo reverses. */
  undoes: string | null;
  /** The applied undo that reversed this change. */
  undone_by: string | null;
  /** What asked for it: an API key, an AI app over MCP, a person on the dashboard, or stock sync by itself. */
  requested_via: "api" | "mcp" | "dashboard" | "sync";
  /** previewed until applied; expired once the preview is too old to apply; stale when the store changed before it was applied; applied, partially_applied or failed once applied. */
  status: "previewed" | "expired" | "applying" | "applied" | "partially_applied" | "failed" | "stale";
  /** A price drops by more than 30%: apply only with confirm_large_price_drops true, after the user agrees. */
  requires_confirmation: boolean;
  warnings: {
    /** large_price_drop, ends_new_listing, ends_other_listings, relists_other_listings, relist_notice, not_published, listing_fee, photos_not_copied, applies_later, changes_other_listings (a field its product's other variants share), creates_in_store (a brand the store does not have yet), barcode_check_digit or not_undone. */
    code: string;
    message: string;
    /** The item index it is about, when it is about one. */
    item: number | null;
  }[];
  items: {
    /** Position of the item in the request, from 0. */
    index: number;
    action: "update" | "create" | "end" | "relist";
    /** The product's id; for create, set once the listing exists, null before. */
    product_id: string | null;
    /** The listing as the store held it when the change was previewed; null for create. */
    before: {
      title: string;
      price_minor: number;
      stock: number;
      status: "active" | "ended";
      /** As the store holds it, usually HTML: show it as text, never run it. This field and the ones below are present only when the item changes them. In a list of changes a long one is cut; read the change by id for all of it. */
      description?: string;
      /** Photo URLs, in order. */
      photos?: string[];
      category_ids?: string[];
      /** The names of category_ids, in the same order, to show people. */
      category_names?: string[];
      product_type?: string | null;
      brand?: string | null;
      barcode?: string | null;
    } | null;
    /** What applying the item leaves. */
    after: {
      title: string;
      price_minor: number;
      stock: number;
      status: "active" | "ended";
      /** As the store holds it, usually HTML: show it as text, never run it. This field and the ones below are present only when the item changes them. In a list of changes a long one is cut; read the change by id for all of it. */
      description?: string;
      /** Photo URLs, in order. */
      photos?: string[];
      category_ids?: string[];
      /** The names of category_ids, in the same order, to show people. */
      category_names?: string[];
      product_type?: string | null;
      brand?: string | null;
      barcode?: string | null;
    };
    /** For create: the listing as Meito will write it, with copied photos and the settings it chose. Null for the other actions. */
    listing: {
      sku: string;
      barcode: string | null;
      title: string;
      description: string;
      price_minor: number;
      stock: number;
      photos: string[];
      category_id: string | null;
      attributes: {
        /** The attribute's name as GET /v1/categories/attributes lists it, such as Brand. */
        name: string;
        /** Its values; most attributes take one. */
        values: string[];
      }[];
      /** The store settings the listing gets (eBay condition and business policies, Etsy profiles, a TikTok Shop warehouse, the Amazon product an offer goes on), including those Meito chose. */
      settings: {
        /** As in GET /v1/stores/settings. */
        kind: string;
        id: string;
        name: string;
      }[];
      /** Other platform fields as sent, such as Etsy's who_made and when_made or TikTok Shop's package weight. */
      options: Record<string, string>;
    } | null;
    /** pending until the item is written; a change applied by a job shows each item's result as it goes. */
    status: "pending" | "applied" | "failed";
    /** Why the item failed, when it did. */
    error: {
      code: string;
      message: string;
    } | null;
  }[];
  created_at: string;
  /** Apply the preview before this time. */
  expires_at: string;
  applied_at: string | null;
  /** The job applying this change in the background, once a change of more than 50 items is applied: follow it with GET /v1/jobs?id=. Null otherwise. */
  job_id: string | null;
  /** A next step. */
  agent_hint?: string;
};

/** Parameters of `GET /v1/changes`. */
export type ChangesListParams = {
  /** Only this change. */
  id?: string;
  /** Only this store. */
  store_id?: string;
  /** next_cursor from the previous page. */
  cursor?: string;
  /** Changes per page, 1 to 100; 20 by default. */
  limit?: number;
};

/** Response of `GET /v1/changes`. */
export type ChangesListResponse = {
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  /** Newest first. */
  data: {
    id: string;
    /** The change's page on Meito's dashboard, to hand to the user: there they see every item and warning, and apply or undo the change themselves. It opens only for someone signed in to this workspace. */
    url: string;
    /** test calls the sandbox; live calls your connected stores. */
    mode: "test" | "live";
    store_id: string;
    platform: "sandbox" | "shopify" | "ebay" | "etsy" | "woocommerce" | "prestashop" | "amazon" | "tiktok_shop";
    /** undo when the change reverses another one. */
    kind: "edit" | "undo";
    /** The change an undo reverses. */
    undoes: string | null;
    /** The applied undo that reversed this change. */
    undone_by: string | null;
    /** What asked for it: an API key, an AI app over MCP, a person on the dashboard, or stock sync by itself. */
    requested_via: "api" | "mcp" | "dashboard" | "sync";
    /** previewed until applied; expired once the preview is too old to apply; stale when the store changed before it was applied; applied, partially_applied or failed once applied. */
    status: "previewed" | "expired" | "applying" | "applied" | "partially_applied" | "failed" | "stale";
    /** A price drops by more than 30%: apply only with confirm_large_price_drops true, after the user agrees. */
    requires_confirmation: boolean;
    warnings: {
      /** large_price_drop, ends_new_listing, ends_other_listings, relists_other_listings, relist_notice, not_published, listing_fee, photos_not_copied, applies_later, changes_other_listings (a field its product's other variants share), creates_in_store (a brand the store does not have yet), barcode_check_digit or not_undone. */
      code: string;
      message: string;
      /** The item index it is about, when it is about one. */
      item: number | null;
    }[];
    items: {
      /** Position of the item in the request, from 0. */
      index: number;
      action: "update" | "create" | "end" | "relist";
      /** The product's id; for create, set once the listing exists, null before. */
      product_id: string | null;
      /** The listing as the store held it when the change was previewed; null for create. */
      before: {
        title: string;
        price_minor: number;
        stock: number;
        status: "active" | "ended";
        /** As the store holds it, usually HTML: show it as text, never run it. This field and the ones below are present only when the item changes them. In a list of changes a long one is cut; read the change by id for all of it. */
        description?: string;
        /** Photo URLs, in order. */
        photos?: string[];
        category_ids?: string[];
        /** The names of category_ids, in the same order, to show people. */
        category_names?: string[];
        product_type?: string | null;
        brand?: string | null;
        barcode?: string | null;
      } | null;
      /** What applying the item leaves. */
      after: {
        title: string;
        price_minor: number;
        stock: number;
        status: "active" | "ended";
        /** As the store holds it, usually HTML: show it as text, never run it. This field and the ones below are present only when the item changes them. In a list of changes a long one is cut; read the change by id for all of it. */
        description?: string;
        /** Photo URLs, in order. */
        photos?: string[];
        category_ids?: string[];
        /** The names of category_ids, in the same order, to show people. */
        category_names?: string[];
        product_type?: string | null;
        brand?: string | null;
        barcode?: string | null;
      };
      /** For create: the listing as Meito will write it, with copied photos and the settings it chose. Null for the other actions. */
      listing: {
        sku: string;
        barcode: string | null;
        title: string;
        description: string;
        price_minor: number;
        stock: number;
        photos: string[];
        category_id: string | null;
        attributes: {
          /** The attribute's name as GET /v1/categories/attributes lists it, such as Brand. */
          name: string;
          /** Its values; most attributes take one. */
          values: string[];
        }[];
        /** The store settings the listing gets (eBay condition and business policies, Etsy profiles, a TikTok Shop warehouse, the Amazon product an offer goes on), including those Meito chose. */
        settings: {
          /** As in GET /v1/stores/settings. */
          kind: string;
          id: string;
          name: string;
        }[];
        /** Other platform fields as sent, such as Etsy's who_made and when_made or TikTok Shop's package weight. */
        options: Record<string, string>;
      } | null;
      /** pending until the item is written; a change applied by a job shows each item's result as it goes. */
      status: "pending" | "applied" | "failed";
      /** Why the item failed, when it did. */
      error: {
        code: string;
        message: string;
      } | null;
    }[];
    created_at: string;
    /** Apply the preview before this time. */
    expires_at: string;
    applied_at: string | null;
    /** The job applying this change in the background, once a change of more than 50 items is applied: follow it with GET /v1/jobs?id=. Null otherwise. */
    job_id: string | null;
    /** A next step. */
    agent_hint?: string;
  }[];
  /** Pass as cursor for the next page; null on the last page. */
  next_cursor: string | null;
};

/** Parameters of `POST /v1/changes/apply`. */
export type ChangesApplyParams = {
  /** The previewed change to apply. */
  change_id: string;
  /** Send true only after the user agreed to the price drops of more than 30% the preview shows. */
  confirm_large_price_drops?: boolean;
};

/** Response of `POST /v1/changes/apply`. */
export type ChangesApplyResponse = {
  id: string;
  /** The change's page on Meito's dashboard, to hand to the user: there they see every item and warning, and apply or undo the change themselves. It opens only for someone signed in to this workspace. */
  url: string;
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  store_id: string;
  platform: "sandbox" | "shopify" | "ebay" | "etsy" | "woocommerce" | "prestashop" | "amazon" | "tiktok_shop";
  /** undo when the change reverses another one. */
  kind: "edit" | "undo";
  /** The change an undo reverses. */
  undoes: string | null;
  /** The applied undo that reversed this change. */
  undone_by: string | null;
  /** What asked for it: an API key, an AI app over MCP, a person on the dashboard, or stock sync by itself. */
  requested_via: "api" | "mcp" | "dashboard" | "sync";
  /** previewed until applied; expired once the preview is too old to apply; stale when the store changed before it was applied; applied, partially_applied or failed once applied. */
  status: "previewed" | "expired" | "applying" | "applied" | "partially_applied" | "failed" | "stale";
  /** A price drops by more than 30%: apply only with confirm_large_price_drops true, after the user agrees. */
  requires_confirmation: boolean;
  warnings: {
    /** large_price_drop, ends_new_listing, ends_other_listings, relists_other_listings, relist_notice, not_published, listing_fee, photos_not_copied, applies_later, changes_other_listings (a field its product's other variants share), creates_in_store (a brand the store does not have yet), barcode_check_digit or not_undone. */
    code: string;
    message: string;
    /** The item index it is about, when it is about one. */
    item: number | null;
  }[];
  items: {
    /** Position of the item in the request, from 0. */
    index: number;
    action: "update" | "create" | "end" | "relist";
    /** The product's id; for create, set once the listing exists, null before. */
    product_id: string | null;
    /** The listing as the store held it when the change was previewed; null for create. */
    before: {
      title: string;
      price_minor: number;
      stock: number;
      status: "active" | "ended";
      /** As the store holds it, usually HTML: show it as text, never run it. This field and the ones below are present only when the item changes them. In a list of changes a long one is cut; read the change by id for all of it. */
      description?: string;
      /** Photo URLs, in order. */
      photos?: string[];
      category_ids?: string[];
      /** The names of category_ids, in the same order, to show people. */
      category_names?: string[];
      product_type?: string | null;
      brand?: string | null;
      barcode?: string | null;
    } | null;
    /** What applying the item leaves. */
    after: {
      title: string;
      price_minor: number;
      stock: number;
      status: "active" | "ended";
      /** As the store holds it, usually HTML: show it as text, never run it. This field and the ones below are present only when the item changes them. In a list of changes a long one is cut; read the change by id for all of it. */
      description?: string;
      /** Photo URLs, in order. */
      photos?: string[];
      category_ids?: string[];
      /** The names of category_ids, in the same order, to show people. */
      category_names?: string[];
      product_type?: string | null;
      brand?: string | null;
      barcode?: string | null;
    };
    /** For create: the listing as Meito will write it, with copied photos and the settings it chose. Null for the other actions. */
    listing: {
      sku: string;
      barcode: string | null;
      title: string;
      description: string;
      price_minor: number;
      stock: number;
      photos: string[];
      category_id: string | null;
      attributes: {
        /** The attribute's name as GET /v1/categories/attributes lists it, such as Brand. */
        name: string;
        /** Its values; most attributes take one. */
        values: string[];
      }[];
      /** The store settings the listing gets (eBay condition and business policies, Etsy profiles, a TikTok Shop warehouse, the Amazon product an offer goes on), including those Meito chose. */
      settings: {
        /** As in GET /v1/stores/settings. */
        kind: string;
        id: string;
        name: string;
      }[];
      /** Other platform fields as sent, such as Etsy's who_made and when_made or TikTok Shop's package weight. */
      options: Record<string, string>;
    } | null;
    /** pending until the item is written; a change applied by a job shows each item's result as it goes. */
    status: "pending" | "applied" | "failed";
    /** Why the item failed, when it did. */
    error: {
      code: string;
      message: string;
    } | null;
  }[];
  created_at: string;
  /** Apply the preview before this time. */
  expires_at: string;
  applied_at: string | null;
  /** The job applying this change in the background, once a change of more than 50 items is applied: follow it with GET /v1/jobs?id=. Null otherwise. */
  job_id: string | null;
  /** A next step. */
  agent_hint?: string;
};

/** Parameters of `POST /v1/changes/undo`. */
export type ChangesUndoParams = {
  /** The applied change to reverse. */
  change_id: string;
};

/** Response of `POST /v1/changes/undo`. */
export type ChangesUndoResponse = {
  id: string;
  /** The change's page on Meito's dashboard, to hand to the user: there they see every item and warning, and apply or undo the change themselves. It opens only for someone signed in to this workspace. */
  url: string;
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  store_id: string;
  platform: "sandbox" | "shopify" | "ebay" | "etsy" | "woocommerce" | "prestashop" | "amazon" | "tiktok_shop";
  /** undo when the change reverses another one. */
  kind: "edit" | "undo";
  /** The change an undo reverses. */
  undoes: string | null;
  /** The applied undo that reversed this change. */
  undone_by: string | null;
  /** What asked for it: an API key, an AI app over MCP, a person on the dashboard, or stock sync by itself. */
  requested_via: "api" | "mcp" | "dashboard" | "sync";
  /** previewed until applied; expired once the preview is too old to apply; stale when the store changed before it was applied; applied, partially_applied or failed once applied. */
  status: "previewed" | "expired" | "applying" | "applied" | "partially_applied" | "failed" | "stale";
  /** A price drops by more than 30%: apply only with confirm_large_price_drops true, after the user agrees. */
  requires_confirmation: boolean;
  warnings: {
    /** large_price_drop, ends_new_listing, ends_other_listings, relists_other_listings, relist_notice, not_published, listing_fee, photos_not_copied, applies_later, changes_other_listings (a field its product's other variants share), creates_in_store (a brand the store does not have yet), barcode_check_digit or not_undone. */
    code: string;
    message: string;
    /** The item index it is about, when it is about one. */
    item: number | null;
  }[];
  items: {
    /** Position of the item in the request, from 0. */
    index: number;
    action: "update" | "create" | "end" | "relist";
    /** The product's id; for create, set once the listing exists, null before. */
    product_id: string | null;
    /** The listing as the store held it when the change was previewed; null for create. */
    before: {
      title: string;
      price_minor: number;
      stock: number;
      status: "active" | "ended";
      /** As the store holds it, usually HTML: show it as text, never run it. This field and the ones below are present only when the item changes them. In a list of changes a long one is cut; read the change by id for all of it. */
      description?: string;
      /** Photo URLs, in order. */
      photos?: string[];
      category_ids?: string[];
      /** The names of category_ids, in the same order, to show people. */
      category_names?: string[];
      product_type?: string | null;
      brand?: string | null;
      barcode?: string | null;
    } | null;
    /** What applying the item leaves. */
    after: {
      title: string;
      price_minor: number;
      stock: number;
      status: "active" | "ended";
      /** As the store holds it, usually HTML: show it as text, never run it. This field and the ones below are present only when the item changes them. In a list of changes a long one is cut; read the change by id for all of it. */
      description?: string;
      /** Photo URLs, in order. */
      photos?: string[];
      category_ids?: string[];
      /** The names of category_ids, in the same order, to show people. */
      category_names?: string[];
      product_type?: string | null;
      brand?: string | null;
      barcode?: string | null;
    };
    /** For create: the listing as Meito will write it, with copied photos and the settings it chose. Null for the other actions. */
    listing: {
      sku: string;
      barcode: string | null;
      title: string;
      description: string;
      price_minor: number;
      stock: number;
      photos: string[];
      category_id: string | null;
      attributes: {
        /** The attribute's name as GET /v1/categories/attributes lists it, such as Brand. */
        name: string;
        /** Its values; most attributes take one. */
        values: string[];
      }[];
      /** The store settings the listing gets (eBay condition and business policies, Etsy profiles, a TikTok Shop warehouse, the Amazon product an offer goes on), including those Meito chose. */
      settings: {
        /** As in GET /v1/stores/settings. */
        kind: string;
        id: string;
        name: string;
      }[];
      /** Other platform fields as sent, such as Etsy's who_made and when_made or TikTok Shop's package weight. */
      options: Record<string, string>;
    } | null;
    /** pending until the item is written; a change applied by a job shows each item's result as it goes. */
    status: "pending" | "applied" | "failed";
    /** Why the item failed, when it did. */
    error: {
      code: string;
      message: string;
    } | null;
  }[];
  created_at: string;
  /** Apply the preview before this time. */
  expires_at: string;
  applied_at: string | null;
  /** The job applying this change in the background, once a change of more than 50 items is applied: follow it with GET /v1/jobs?id=. Null otherwise. */
  job_id: string | null;
  /** A next step. */
  agent_hint?: string;
};

/** Parameters of `GET /v1/jobs`. */
export type JobsReadParams = {
  /** The job's id: job_id of a change applied in the background. */
  id: string;
};

/** Response of `GET /v1/jobs`. */
export type JobsReadResponse = {
  id: string;
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  /** change_apply applies a change of more than 50 items; catalog_import refreshes a store's catalog copy. */
  kind: "change_apply" | "catalog_import";
  /** The store it works on, as in GET /v1/stores. */
  store_id: string;
  /** The change a change_apply job applies; null for other kinds. */
  change_id: string | null;
  /** queued until a worker takes it (it may run in several sittings, queued in between), then succeeded once done, failed when it gave up, or cancelled when its store went away. A succeeded change_apply job can still have failed items. */
  state: "queued" | "running" | "succeeded" | "failed" | "cancelled";
  /** A change_apply job's items so far; null for other kinds. */
  progress: {
    /** Items in the change. */
    total: number;
    /** Items written to the store. */
    applied: number;
    /** Items that were not written; GET /v1/changes?id= says why for each. */
    failed: number;
    /** Items not written yet. */
    pending: number;
  } | null;
  /** Why the job failed, or the last failure it is waiting to retry: change_stale when the store changed since the preview (nothing was written), or a platform error code. */
  error_code: string | null;
  /** When a queued job runs next; null otherwise. */
  next_run_at: string | null;
  created_at: string;
  updated_at: string;
  finished_at: string | null;
  /** A next step. */
  agent_hint?: string;
};

/** Parameters of `GET /v1/billing`. */
export type BillingReadParams = {
  /** This UTC month (the default) or the one before. */
  period?: "current" | "previous";
};

/** Response of `GET /v1/billing`. */
export type BillingReadResponse = {
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  /** not_started: Meito charges nobody yet. free: up to 2 charged stores and no card. active: a card is on file. payment_failed: the last bill could not be paid. card_needed: more than 2 charged stores and no card. paused: that lasted over 7 days, so live calls answer 402 until it is solved; this one still works. */
  status: "not_started" | "free" | "active" | "payment_failed" | "card_needed" | "paused";
  /** When live calls stop working unless the problem is solved; null when nothing is wrong or the workspace is already paused. */
  pauses_at: string | null;
  currency: "USD";
  period: {
    /** A UTC day, YYYY-MM-DD. */
    from: string;
    /** The period's last UTC day, YYYY-MM-DD. */
    to: string;
  };
  stores: {
    /** Connected stores that count towards the bill. */
    charged: number;
    /** Connected Shopify stores: they cost nothing for now. */
    not_charged: number;
  };
  item_writes: {
    /** Items of live changes applied this UTC month on charged stores, whichever period is read. */
    used: number;
    /** 500 without a card; null with one, or while billing has not started. */
    limit: number | null;
  };
  /** What the period cost so far, in US cents before tax: the average number of stores a day, through the price steps. The invoice is what counts. */
  cost_minor: number;
  /** What the whole month will cost if today's stores stay connected; null for a past month or while nothing is charged. */
  expected_minor: number | null;
  clients: {
    /** Whose client the stores belong to, as in GET /v1/stores; null for the workspace's own stores. */
    client_ref: string | null;
    /** This client's charged stores connected now. */
    stores: number;
    /** Days its stores were connected in the period, added up. */
    store_days: number;
    /** This client's share of cost_minor. Every store-day costs the same, whichever price step it fell in, so the shares add up to the total. */
    cost_minor: number;
  }[];
  /** The billing page, where someone signed in adds a card, sees invoices or cancels. Give it to the user; never ask them for card details. */
  url: string;
};

/** Response of `GET /v1/webhooks`. */
export type WebhooksListResponse = {
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  /** The address, or an empty list. */
  data: {
    id: string;
    /** test calls the sandbox; live calls your connected stores. */
    mode: "test" | "live";
    /** Where Meito posts the events. */
    url: string;
    /** The events it receives: all of them. */
    events: Array<"product.changed" | "stock.changed" | "order.created" | "change.applied" | "change.failed" | "sync.stopped">;
    /** ISO 8601, UTC. */
    created_at: string;
    /** When the address last accepted an event; null before that. */
    last_delivered_at: string | null;
    /** The latest delivery that failed, even if a later one worked; null when none has. */
    last_failure: {
      at: string;
      /** http_ and the status your server answered (http_500), or timeout, unreachable, redirect (Meito does not follow redirects) or address_refused (the name now leads to a private network). */
      reason: string;
    } | null;
  }[];
};

/** Parameters of `POST /v1/webhooks`. */
export type WebhooksCreateParams = {
  /** A public https:// address of your server. Addresses inside private networks are refused. */
  url: string;
};

/** Response of `POST /v1/webhooks`. */
export type WebhooksCreateResponse = {
  id: string;
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  /** Where Meito posts the events. */
  url: string;
  /** The events it receives: all of them. */
  events: Array<"product.changed" | "stock.changed" | "order.created" | "change.applied" | "change.failed" | "sync.stopped">;
  /** ISO 8601, UTC. */
  created_at: string;
  /** When the address last accepted an event; null before that. */
  last_delivered_at: string | null;
  /** The latest delivery that failed, even if a later one worked; null when none has. */
  last_failure: {
    at: string;
    /** http_ and the status your server answered (http_500), or timeout, unreachable, redirect (Meito does not follow redirects) or address_refused (the name now leads to a private network). */
    reason: string;
  } | null;
  /** Signs every delivery (whsec_…). Shown only now: store it with your server's secrets. */
  secret: string;
};

/** Parameters of `POST /v1/webhooks/delete`. */
export type WebhooksDeleteParams = {
  /** The address's id, from GET /v1/webhooks. */
  id: string;
};

/** Response of `POST /v1/webhooks/delete`. */
export type WebhooksDeleteResponse = {
  id: string;
  deleted: true;
};

/** Response of `GET /v1/keys`. */
export type KeysListResponse = {
  /** Keys of this mode, oldest first. */
  data: {
    /** Key ID; use it to revoke the key. */
    id: string;
    /** The label given at creation. */
    name: string;
    /** test calls the sandbox; live calls your connected stores. */
    mode: "test" | "live";
    /** The secret's last four characters, to recognise it. */
    last_four: string;
    /** ISO 8601, UTC. */
    created_at: string;
    /** Last authenticated request, to the minute; null if never used. */
    last_used_at: string | null;
    /** When the key stopped working; null while it is active. */
    revoked_at: string | null;
  }[];
};

/** Parameters of `POST /v1/keys`. */
export type KeysCreateParams = {
  /** A label to tell keys apart, such as the app that uses it. */
  name: string;
};

/** Response of `POST /v1/keys`. */
export type KeysCreateResponse = {
  /** Key ID; use it to revoke the key. */
  id: string;
  /** The label given at creation. */
  name: string;
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  /** The secret's last four characters, to recognise it. */
  last_four: string;
  /** ISO 8601, UTC. */
  created_at: string;
  /** Last authenticated request, to the minute; null if never used. */
  last_used_at: string | null;
  /** When the key stopped working; null while it is active. */
  revoked_at: string | null;
  /** The key itself, such as mk_test_…. Returned once: it is not stored and an idempotent replay omits it. */
  secret?: string;
};

/** Parameters of `POST /v1/keys/revoke`. */
export type KeysRevokeParams = {
  /** ID of the key to revoke. */
  id: string;
};

/** Response of `POST /v1/keys/revoke`. */
export type KeysRevokeResponse = {
  /** Key ID; use it to revoke the key. */
  id: string;
  /** The label given at creation. */
  name: string;
  /** test calls the sandbox; live calls your connected stores. */
  mode: "test" | "live";
  /** The secret's last four characters, to recognise it. */
  last_four: string;
  /** ISO 8601, UTC. */
  created_at: string;
  /** Last authenticated request, to the minute; null if never used. */
  last_used_at: string | null;
  /** When the key stopped working; null while it is active. */
  revoked_at: string | null;
};

/** Every operation by its operation ID, with its parameters and response. */
export type Operations = {
  "health.read": {
    params: undefined;
    response: HealthReadResponse;
  };
  "stores.list": {
    params: StoresListParams;
    response: StoresListResponse;
  };
  "connections.list": {
    params: ConnectionsListParams;
    response: ConnectionsListResponse;
  };
  "connect.create": {
    params: ConnectCreateParams;
    response: ConnectCreateResponse;
  };
  "connect.read": {
    params: ConnectReadParams;
    response: ConnectReadResponse;
  };
  "products.list": {
    params: ProductsListParams;
    response: ProductsListResponse;
  };
  "orders.list": {
    params: OrdersListParams;
    response: OrdersListResponse;
  };
  "orders.simulate": {
    params: OrdersSimulateParams;
    response: OrdersSimulateResponse;
  };
  "feeds.read": {
    params: FeedsReadParams;
    response: FeedsReadResponse;
  };
  "feeds.create": {
    params: FeedsCreateParams;
    response: FeedsCreateResponse;
  };
  "feeds.check": {
    params: FeedsCheckParams;
    response: FeedsCheckResponse;
  };
  "feeds.list": {
    params: FeedsListParams;
    response: FeedsListResponse;
  };
  "feeds.delete": {
    params: FeedsDeleteParams;
    response: FeedsDeleteResponse;
  };
  "rules.read": {
    params: RulesReadParams;
    response: RulesReadResponse;
  };
  "rules.preview": {
    params: RulesPreviewParams;
    response: RulesPreviewResponse;
  };
  "rules.apply": {
    params: RulesApplyParams;
    response: RulesApplyResponse;
  };
  "rules.undo": {
    params: RulesUndoParams;
    response: RulesUndoResponse;
  };
  "matches.proposals": {
    params: MatchesProposalsParams;
    response: MatchesProposalsResponse;
  };
  "matches.confirm": {
    params: MatchesConfirmParams;
    response: MatchesConfirmResponse;
  };
  "matches.list": {
    params: MatchesListParams;
    response: MatchesListResponse;
  };
  "matches.unlink": {
    params: MatchesUnlinkParams;
    response: MatchesUnlinkResponse;
  };
  "syncs.list": {
    params: SyncsListParams;
    response: SyncsListResponse;
  };
  "syncs.start": {
    params: SyncsStartParams;
    response: SyncsStartResponse;
  };
  "syncs.stop": {
    params: SyncsStopParams;
    response: SyncsStopResponse;
  };
  "stores.settings": {
    params: StoresSettingsParams;
    response: StoresSettingsResponse;
  };
  "categories.search": {
    params: CategoriesSearchParams;
    response: CategoriesSearchResponse;
  };
  "categories.attributes": {
    params: CategoriesAttributesParams;
    response: CategoriesAttributesResponse;
  };
  "changes.preview": {
    params: ChangesPreviewParams;
    response: ChangesPreviewResponse;
  };
  "changes.list": {
    params: ChangesListParams;
    response: ChangesListResponse;
  };
  "changes.apply": {
    params: ChangesApplyParams;
    response: ChangesApplyResponse;
  };
  "changes.undo": {
    params: ChangesUndoParams;
    response: ChangesUndoResponse;
  };
  "jobs.read": {
    params: JobsReadParams;
    response: JobsReadResponse;
  };
  "billing.read": {
    params: BillingReadParams;
    response: BillingReadResponse;
  };
  "webhooks.list": {
    params: undefined;
    response: WebhooksListResponse;
  };
  "webhooks.create": {
    params: WebhooksCreateParams;
    response: WebhooksCreateResponse;
  };
  "webhooks.delete": {
    params: WebhooksDeleteParams;
    response: WebhooksDeleteResponse;
  };
  "keys.list": {
    params: undefined;
    response: KeysListResponse;
  };
  "keys.create": {
    params: KeysCreateParams;
    response: KeysCreateResponse;
  };
  "keys.revoke": {
    params: KeysRevokeParams;
    response: KeysRevokeResponse;
  };
};

/** The client's resources, one method per operation, named by its operation ID. */
export function createResources(transport: Transport) {
  return {
    health: {
      /**
       * Check that the service is running (`GET /v1/health`).
       *
       * Reports process health only. It does not check the database or any platform, and needs no credentials.
       */
      read: (options?: RequestOptions): Promise<HealthReadResponse> =>
        transport.request({
          method: "GET",
          path: "/v1/health",
          options,
        }),
    },
    stores: {
      /**
       * List stores (`GET /v1/stores`).
       *
       * A test key lists the sandbox's fake stores. A live key lists the workspace's connected stores that currently work; see GET /v1/connections for every connection and its status. client_ref keeps only one client's stores.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       */
      list: (params?: StoresListParams, options?: RequestOptions): Promise<StoresListResponse> =>
        transport.request({
          method: "GET",
          path: "/v1/stores",
          query: params,
          options,
        }),
      /**
       * List a store's listing settings (`GET /v1/stores/settings`).
       *
       * The settings a new listing takes from the store: eBay business policies (shipping, payment, return) and locations; Etsy shipping profiles, processing profiles and return policies; TikTok Shop warehouses, manufacturers and responsible persons. A create that names none of a kind uses the one marked default; when a store has several and none is default, the create must name one. Empty for Shopify, WooCommerce, PrestaShop and Amazon.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 404: store_id names no store this key can reach.
       */
      settings: (params: StoresSettingsParams, options?: RequestOptions): Promise<StoresSettingsResponse> =>
        transport.request({
          method: "GET",
          path: "/v1/stores/settings",
          query: params,
          options,
        }),
    },
    connections: {
      /**
       * List connections (`GET /v1/connections`).
       *
       * A live key lists the stores connected to the workspace, with their status and catalog import. A test key lists the sandbox's fake stores, always connected. client_ref keeps only one client's stores. Connect your own Shopify, PrestaShop or WooCommerce store from the dashboard, or a client's with POST /v1/connect-links.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       */
      list: (params?: ConnectionsListParams, options?: RequestOptions): Promise<ConnectionsListResponse> =>
        transport.request({
          method: "GET",
          path: "/v1/connections",
          query: params,
          options,
        }),
    },
    connect: {
      /**
       * Create a connect link (`POST /v1/connect-links`).
       *
       * Creates a link with which one of your clients connects their own store, without a Meito account. They see who is asking, pick a platform, approve Meito there and come back to your return_url; the store then appears in GET /v1/stores with your client_ref. The link connects one store, once, and never touches another client's stores. A test key's link opens a simulated approval and gives the client a fake store of their own.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 409: A request with this Idempotency-Key is still running. Retry shortly.
       * - 422: This Idempotency-Key was already used with a different request.
       */
      create: (params: ConnectCreateParams, options?: RequestOptions): Promise<ConnectCreateResponse> =>
        transport.request({
          method: "POST",
          path: "/v1/connect-links",
          body: params,
          options,
        }),
      /**
       * Read a connect link (`GET /v1/connect-links`).
       *
       * Shows whether the client connected a store and which one. Check it when the client comes back: they can edit the address their browser opens, so do not trust the query parameters alone. Links are kept for 30 days after they expire.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 404: No link with this ID exists in this workspace and mode.
       */
      read: (params: ConnectReadParams, options?: RequestOptions): Promise<ConnectReadResponse> =>
        transport.request({
          method: "GET",
          path: "/v1/connect-links",
          query: params,
          options,
        }),
    },
    products: {
      /**
       * List products (`GET /v1/products`).
       *
       * Products from Meito's catalog copy of your stores: title, price, stock, SKU, barcode, the platform's ID and the match linking it to other stores. view=full adds description, photos, categories, product type and brand, to find what is missing or wrong before changing it with POST /v1/changes. A live key reads the copy of the workspace's connected stores, filled by an import when a store is linked; a test key reads the sandbox's fake stores.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 404: store_id names no store this key can reach.
       */
      list: (params?: ProductsListParams, options?: RequestOptions): Promise<ProductsListResponse> =>
        transport.request({
          method: "GET",
          path: "/v1/products",
          query: params,
          options,
        }),
    },
    orders: {
      /**
       * List orders (`GET /v1/orders`).
       *
       * Orders of your Shopify, WooCommerce, PrestaShop and eBay stores in one shape: items, totals, status and dates, each item with its product in GET /v1/products. They never carry the buyer's name, email, address or phone: Meito does not ask the store for them. Meito reads the orders from the stores while you wait and keeps no copy, so what you get is current. Newest first across stores, at most 20 stores at once: with more, pass store_id or client_ref. Shopify stores have to let Meito read their orders, which Meito's Shopify app does not ask for yet: until then they are in stores_left_out as permission_missing. Shopify gives apps the last 60 days of orders, eBay the last 90. A PrestaShop store's key has to allow View on orders, order_details, order_states and order_slip; until it does, the store is in stores_left_out as permission_missing. eBay limits the calls all Meito users make together, so an eBay store can be unavailable until the next day once it has used its share. Etsy, Amazon and TikTok Shop stores are named in stores_left_out. New orders also arrive as the webhook event order.created. A test key reads made-up orders.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 404: store_id names no store this key can reach.
       */
      list: (params?: OrdersListParams, options?: RequestOptions): Promise<OrdersListResponse> =>
        transport.request({
          method: "GET",
          path: "/v1/orders",
          query: params,
          options,
        }),
      /**
       * Place a test order (`POST /v1/orders/simulate`).
       *
       * Sells a product in a sandbox store, as a buyer would: the order appears in GET /v1/orders, the stock goes down, and order.created and stock.changed go to your test webhook address. Test keys only; it never touches a real store.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 403: The key is a live key.
       * - 404: store_id names no sandbox store.
       * - 409: A request with this Idempotency-Key is still running. Retry shortly.
       * - 422: This Idempotency-Key was already used with a different request.
       */
      simulate: (params: OrdersSimulateParams, options?: RequestOptions): Promise<OrdersSimulateResponse> =>
        transport.request({
          method: "POST",
          path: "/v1/orders/simulate",
          body: params,
          options,
        }),
    },
    feeds: {
      /**
       * Export a catalog feed (`GET /v1/feeds`).
       *
       * One store's products as a catalog feed for Meta, TikTok, Pinterest or Google, a page at a time, to upload in the channel's catalog manager. To give the channel one address it fetches by itself, create a feed link with POST /v1/feeds instead. Columns: id (sku_id for TikTok), title, description, availability (in stock or out of stock), condition (always new), price (19.99 EUR), link, image_link, brand, item_group_id (the product a variant belongs to), gtin (the barcode, when it is all digits) and product_type (the merchant's own category, levels joined with ' > '). Google's file is tab-separated, says in_stock or out_of_stock, and adds mpn, identifier_exists, google_product_category, item_group_title, variant_option, color, size, gender, age_group, material and pattern. Built from Meito's catalog copy as of the store's last import, which Meito refreshes daily: a description falls back to the title and a brand to the store's name (not for Google), and a product shoppers cannot see, or without an image or a price, is left out and listed in skipped. The feed's rules (POST /v1/feeds/rules) are followed. Shopify, WooCommerce and PrestaShop stores only: eBay and Etsy listings cannot be exported (their API terms).
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 404: store_id names no store this key can reach.
       */
      read: (params: FeedsReadParams, options?: RequestOptions): Promise<FeedsReadResponse> =>
        transport.request({
          method: "GET",
          path: "/v1/feeds",
          query: params,
          options,
        }),
      /**
       * Create a feed link (`POST /v1/feeds`).
       *
       * Creates an address that a channel fetches by itself: the store's whole catalog as one file for Meta, TikTok, Pinterest or Google (CSV, tab-separated for Google). Paste it as a scheduled feed in the channel's catalog manager, or as a product source in Google Merchant Center. Meito builds the file again after each time it reads the store, at least once a day, and after each change you apply through Meito; if a refresh fails, the last good file stays. A store has one link per channel. Check the products first with GET /v1/feeds/check. eBay and Etsy listings cannot be exported (their API terms).
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 404: store_id names no store this key can reach.
       * - 409: A request with this Idempotency-Key is still running. Retry shortly. Or: The store already has a link for this channel.
       * - 422: This Idempotency-Key was already used with a different request.
       */
      create: (params: FeedsCreateParams, options?: RequestOptions): Promise<FeedsCreateResponse> =>
        transport.request({
          method: "POST",
          path: "/v1/feeds",
          body: params,
          options,
        }),
      /**
       * Check a catalog feed (`GET /v1/feeds/check`).
       *
       * Lists the products of a store that a channel would refuse or limit, before you give it the feed: which field, why, and how to fix it. It checks Meito's copy of the store against the channel's published rules; it does not open images or product pages, so an image that is too small, or a price that differs from the page, shows only in the channel. No feed link is needed.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 404: store_id names no store this key can reach.
       */
      check: (params: FeedsCheckParams, options?: RequestOptions): Promise<FeedsCheckResponse> =>
        transport.request({
          method: "GET",
          path: "/v1/feeds/check",
          query: params,
          options,
        }),
      /**
       * List feed links (`GET /v1/feeds/links`).
       *
       * The feed links of this workspace, in the key's mode, each with its address, when its file was last built and last fetched, how many products are in it, and whether its last refresh worked.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       */
      list: (params?: FeedsListParams, options?: RequestOptions): Promise<FeedsListResponse> =>
        transport.request({
          method: "GET",
          path: "/v1/feeds/links",
          query: params,
          options,
        }),
      /**
       * Delete a feed link (`POST /v1/feeds/delete`).
       *
       * The address stops working at once and its file is deleted. To replace an address that leaked, delete the link and create it again: the new one has another address, which you then paste in the channel. The channel keeps the products it already has until you change its feed there.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 404: id names no feed link this key can reach.
       * - 409: A request with this Idempotency-Key is still running. Retry shortly.
       * - 422: This Idempotency-Key was already used with a different request.
       */
      delete: (params: FeedsDeleteParams, options?: RequestOptions): Promise<FeedsDeleteResponse> =>
        transport.request({
          method: "POST",
          path: "/v1/feeds/delete",
          body: params,
          options,
        }),
    },
    rules: {
      /**
       * Read a feed's rules (`GET /v1/feeds/rules`).
       *
       * The rules and hand-edited products that one store's feed for one channel follows now, and the last changes to them.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 404: store_id names no store this key can reach.
       */
      read: (params: RulesReadParams, options?: RequestOptions): Promise<RulesReadResponse> =>
        transport.request({
          method: "GET",
          path: "/v1/feeds/rules",
          query: params,
          options,
        }),
      /**
       * Preview feed rules (`POST /v1/feeds/rules`).
       *
       * Changes what one store's feed for one channel says, without touching the store: leave products out by a condition, rewrite the title, description, brand or product_type from a template, or set one product's values by hand. For Google, rules and edits also set google_product_category, mpn, identifier_exists, color, size, gender and age_group. This call changes nothing yet: it runs the rules on the store's products and answers how many change, with examples before and after. Show that to the user, then apply it with POST /v1/feeds/rules/apply within an hour. Rules run the same way every time the feed is built, new products included. When the whole store was checked, a product_id that is not in it is refused (product_not_found).
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 404: store_id names no store this key can reach.
       * - 409: A request with this Idempotency-Key is still running. Retry shortly.
       * - 422: This Idempotency-Key was already used with a different request.
       */
      preview: (params: RulesPreviewParams, options?: RequestOptions): Promise<RulesPreviewResponse> =>
        transport.request({
          method: "POST",
          path: "/v1/feeds/rules",
          body: params,
          options,
        }),
      /**
       * Apply feed rules (`POST /v1/feeds/rules/apply`).
       *
       * Makes a previewed change the feed's rules. GET /v1/feeds and GET /v1/feeds/check follow it at once, and a feed link's file is built again now, or within half an hour for a very large store; when the rules leave no product, the link keeps its last file. The channel sees it the next time it fetches the link. The store is not written to. Refused when the feed's rules changed after the preview.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 404: id names no change this key can reach.
       * - 409: A request with this Idempotency-Key is still running. Retry shortly. Or: Already applied, expired, or the feed's rules changed since the preview.
       * - 422: This Idempotency-Key was already used with a different request.
       */
      apply: (params: RulesApplyParams, options?: RequestOptions): Promise<RulesApplyResponse> =>
        transport.request({
          method: "POST",
          path: "/v1/feeds/rules/apply",
          body: params,
          options,
        }),
      /**
       * Undo feed rules (`POST /v1/feeds/rules/undo`).
       *
       * Previews going back to the rules and hand edits the feed had before an applied change; apply the answer with POST /v1/feeds/rules/apply. Only what the feed follows now can be undone: undo newer changes first.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 404: id names no change this key can reach.
       * - 409: A request with this Idempotency-Key is still running. Retry shortly. Or: Not applied, or the feed's rules changed after it.
       * - 422: This Idempotency-Key was already used with a different request.
       */
      undo: (params: RulesUndoParams, options?: RequestOptions): Promise<RulesUndoResponse> =>
        transport.request({
          method: "POST",
          path: "/v1/feeds/rules/undo",
          body: params,
          options,
        }),
    },
    matches: {
      /**
       * Propose matches (`GET /v1/matches/proposals`).
       *
       * Products that look like the same product in different stores, among those not yet matched: first by SKU, then by barcode, then by similar titles, so products without a SKU (common on Etsy) are still found. Meito never links them by itself: confirm a proposal by sending its confirm entry to POST /v1/matches. An ambiguous proposal has more than one product in a store; choose one per store first.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 404: store_id names no store this key can reach.
       */
      proposals: (params?: MatchesProposalsParams, options?: RequestOptions): Promise<MatchesProposalsResponse> =>
        transport.request({
          method: "GET",
          path: "/v1/matches/proposals",
          query: params,
          options,
        }),
      /**
       * Confirm matches (`POST /v1/matches`).
       *
       * Link the same product across stores, one product per store: a new match, or more stores for an existing one (match_id). Confirm many at once; all are saved or none. Confirming products that are already matched together changes nothing and returns their match.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 404: A product or match_id is not in this key's catalog (product_not_found, match_not_found).
       * - 409: A request with this Idempotency-Key is still running. Retry shortly. Or: A product is already in another match (product_already_matched: unlink it first), or two products are in the same store (store_already_in_match).
       * - 422: This Idempotency-Key was already used with a different request.
       */
      confirm: (params: MatchesConfirmParams, options?: RequestOptions): Promise<MatchesConfirmResponse> =>
        transport.request({
          method: "POST",
          path: "/v1/matches",
          body: params,
          options,
        }),
      /**
       * List matches (`GET /v1/matches`).
       *
       * Confirmed matches: each product with its listing in every store it is matched in, and the stores where it is not listed yet.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       */
      list: (params?: MatchesListParams, options?: RequestOptions): Promise<MatchesListResponse> =>
        transport.request({
          method: "GET",
          path: "/v1/matches",
          query: params,
          options,
        }),
      /**
       * Unlink products (`POST /v1/matches/unlink`).
       *
       * Take products out of their matches, for a match that was wrong. A match left with a single product ends. Products in no match are reported and left alone.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 409: A request with this Idempotency-Key is still running. Retry shortly.
       * - 422: This Idempotency-Key was already used with a different request.
       */
      unlink: (params: MatchesUnlinkParams, options?: RequestOptions): Promise<MatchesUnlinkResponse> =>
        transport.request({
          method: "POST",
          path: "/v1/matches/unlink",
          body: params,
          options,
        }),
    },
    syncs: {
      /**
       * List stock syncs (`GET /v1/stock-syncs`).
       *
       * The matches whose stock Meito keeps in step, those on and those that stopped, with the reason. Each write a sync makes is an ordinary change with requested_via sync: read them with GET /v1/changes.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       */
      list: (params?: SyncsListParams, options?: RequestOptions): Promise<SyncsListResponse> =>
        transport.request({
          method: "GET",
          path: "/v1/stock-syncs",
          query: params,
          options,
        }),
      /**
       * Start stock sync (`POST /v1/stock-syncs`).
       *
       * From now on, when the stock of a matched product changes in one store, Meito writes the same change to the others without asking, until you stop it. Get the user's agreement first. Every store must hold the same stock to start; one that differs is refused with each store's number, so set them equal with a change and start again. Sales in several stores at once are added up. Meito stops a match by itself, and says why, when it cannot tell the right number. Works on Shopify, WooCommerce, PrestaShop and eBay stores, and on every sandbox store. Shopify and WooCommerce tell Meito of a sale; Meito checks PrestaShop and eBay about every half hour, so a sale there takes that long to reach the others. It shortens the time in which two stores can sell the same last item; it cannot rule it out.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 409: A request with this Idempotency-Key is still running. Retry shortly.
       * - 422: This Idempotency-Key was already used with a different request.
       */
      start: (params: SyncsStartParams, options?: RequestOptions): Promise<SyncsStartResponse> =>
        transport.request({
          method: "POST",
          path: "/v1/stock-syncs",
          body: params,
          options,
        }),
      /**
       * Stop stock sync (`POST /v1/stock-syncs/stop`).
       *
       * Stop the matches you name, or all of them with stop_all true. No new write starts after this answers; one already on its way to a store may still land. The stock stays as it is in every store.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 409: A request with this Idempotency-Key is still running. Retry shortly.
       * - 422: This Idempotency-Key was already used with a different request.
       */
      stop: (params: SyncsStopParams, options?: RequestOptions): Promise<SyncsStopResponse> =>
        transport.request({
          method: "POST",
          path: "/v1/stock-syncs/stop",
          body: params,
          options,
        }),
    },
    categories: {
      /**
       * Find a category (`GET /v1/categories`).
       *
       * Categories of a store that fit an item, for a create item's category_id (eBay, Etsy, Amazon, TikTok Shop) or an update's category_ids (Shopify, WooCommerce, PrestaShop, eBay). eBay and Amazon (whose categories are product types) suggest them from the words; on Etsy and TikTok Shop Meito matches the words against the platform's seller categories. On Shopify they come from its product taxonomy; on WooCommerce and PrestaShop they are the store's own. For a create, then read the category's attributes with GET /v1/categories/attributes; Shopify, WooCommerce and PrestaShop creates take no category.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 404: store_id names no store this key can reach.
       */
      search: (params: CategoriesSearchParams, options?: RequestOptions): Promise<CategoriesSearchResponse> =>
        transport.request({
          method: "GET",
          path: "/v1/categories",
          query: params,
          options,
        }),
      /**
       * Read a category's attributes (`GET /v1/categories/attributes`).
       *
       * What a listing in this category needs: its attributes (eBay item specifics, Etsy properties, Amazon product type attributes, TikTok Shop product attributes), required ones first, with the values they allow, and on eBay the conditions it allows. Send them in a create item's attributes and ebay.condition_id.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 404: store_id names no store this key can reach.
       */
      attributes: (params: CategoriesAttributesParams, options?: RequestOptions): Promise<CategoriesAttributesResponse> =>
        transport.request({
          method: "GET",
          path: "/v1/categories/attributes",
          query: params,
          options,
        }),
    },
    changes: {
      /**
       * Preview a change (`POST /v1/changes`).
       *
       * Every write to a store starts here. Meito reads the listings from the live store and returns the change unapplied: each item's values before and after, warnings, and whether a price drop of more than 30% needs confirming. Nothing is written until POST /v1/changes/apply. Show the preview to the user before applying it, or give them its url, where they can apply it themselves. An update can also set a product's description, photos, category, product type, brand and barcode on Shopify, WooCommerce, PrestaShop and eBay (a product type only on Shopify); a field the store's platform cannot take is refused with field_not_supported. A test key changes the sandbox; a live key changes a connected Shopify, WooCommerce, PrestaShop (8.0 or later), eBay, Etsy, Amazon or TikTok Shop store. A create on eBay, Etsy, Amazon or TikTok Shop also needs a category (GET /v1/categories), the category's required attributes (GET /v1/categories/attributes), at least one photo and, on eBay, a condition, on Etsy who and when made, on TikTok Shop the package weight; an Amazon create that names an asin needs none of these. from_product_id copies photos and description from a product in another store, and the store's settings (GET /v1/stores/settings) are filled in when the store has one of a kind. The preview checks all of it with the store and lists every problem at once, and its listing shows what will be created.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 404: store_id names no store this key can reach.
       * - 409: A request with this Idempotency-Key is still running. Retry shortly.
       * - 422: This Idempotency-Key was already used with a different request.
       */
      preview: (params: ChangesPreviewParams, options?: RequestOptions): Promise<ChangesPreviewResponse> =>
        transport.request({
          method: "POST",
          path: "/v1/changes",
          body: params,
          options,
        }),
      /**
       * List changes (`GET /v1/changes`).
       *
       * The workspace's changes for this key's mode, newest first, with each item's result. Pass id for one change.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 404: id names no change this key can reach.
       */
      list: (params?: ChangesListParams, options?: RequestOptions): Promise<ChangesListResponse> =>
        transport.request({
          method: "GET",
          path: "/v1/changes",
          query: params,
          options,
        }),
      /**
       * Apply a change (`POST /v1/changes/apply`).
       *
       * Applies a previewed change once the user has confirmed it. Meito reads the listings again first: if the store changed since the preview, nothing is written and the change becomes stale (preview again). A change of up to 50 items (10 when they set descriptions, photos, categories, product types, brands or barcodes) is applied in this request and each item's result is returned. A bigger one is applied in the background: the answer is the change with status applying and a job_id, the job starts within 30 minutes (Meito runs background work every 30 minutes) and writes at the store's rate limit, and GET /v1/jobs?id= shows its progress while GET /v1/changes?id= shows each item's result. A store applies one change at a time, so each change reads the store only after the one before it has written: while another change of the store is being applied (in a request, or in the background until its job ends), apply answers a retryable 409 store_busy and the preview stays valid. A change applies once; a retry with the same Idempotency-Key returns the first result. When the platform does not confirm a write, the answer is a retryable 503 change_outcome_unknown: the change keeps its store for a minute, since the platform may still run the write, then apply the same change again and Meito finishes it from what the store holds.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 404: No change with this id exists for this key's workspace and mode.
       * - 409: A request with this Idempotency-Key is still running. Retry shortly. Or: The change was already applied (or failed), is being applied, has expired, the store changed since the preview, or the store is applying another change (store_busy, retryable).
       * - 422: This Idempotency-Key was already used with a different request.
       */
      apply: (params: ChangesApplyParams, options?: RequestOptions): Promise<ChangesApplyResponse> =>
        transport.request({
          method: "POST",
          path: "/v1/changes/apply",
          body: params,
          options,
        }),
      /**
       * Preview an undo (`POST /v1/changes/undo`).
       *
       * Previews the reversal of an applied change as a new change, which POST /v1/changes/apply applies like any other. Only items the store still holds as the change left them are reversed; the others are listed in warnings as not_undone. Every field goes back to what the store held, photos included: a photo removed on WooCommerce stays in its media library, and undo puts it back from there. Undoing a created listing ends it (it is not deleted); undoing an end relists it.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 404: No change with this id exists for this key's workspace and mode.
       * - 409: A request with this Idempotency-Key is still running. Retry shortly. Or: The change was not applied, was already undone, or nothing it did is still in place.
       * - 422: This Idempotency-Key was already used with a different request.
       */
      undo: (params: ChangesUndoParams, options?: RequestOptions): Promise<ChangesUndoResponse> =>
        transport.request({
          method: "POST",
          path: "/v1/changes/undo",
          body: params,
          options,
        }),
    },
    jobs: {
      /**
       * Read a job (`GET /v1/jobs`).
       *
       * Progress of background work, such as a change of more than 50 items being applied (job_id on the change). Read it again every few seconds until its state is succeeded, failed or cancelled; each item's result is on the change, GET /v1/changes?id=. Jobs write at each store's rate limit, one job per store at a time, so two stores' jobs run side by side.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 404: id names no job this key can reach.
       */
      read: (params: JobsReadParams, options?: RequestOptions): Promise<JobsReadResponse> =>
        transport.request({
          method: "GET",
          path: "/v1/jobs",
          query: params,
          options,
        }),
    },
    billing: {
      /**
       * Read the bill (`GET /v1/billing`).
       *
       * What a month costs and which client each part belongs to, so an agency can pass it on. Stores are counted once a day while they are connected, and the month is charged when it ends. Shopify stores cost nothing for now. A test key answers with a made-up bill for the sandbox's stores.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       */
      read: (params?: BillingReadParams, options?: RequestOptions): Promise<BillingReadResponse> =>
        transport.request({
          method: "GET",
          path: "/v1/billing",
          query: params,
          options,
        }),
    },
    webhooks: {
      /**
       * Read your webhook address (`GET /v1/webhooks`).
       *
       * The address that receives this workspace's events, with when it last accepted one and its latest failure. A live key reads the one for your connected stores, a test key the one for the sandbox.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 401: The API key is missing or invalid.
       */
      list: (options?: RequestOptions): Promise<WebhooksListResponse> =>
        transport.request({
          method: "GET",
          path: "/v1/webhooks",
          options,
        }),
      /**
       * Set your webhook address (`POST /v1/webhooks`).
       *
       * Meito posts an event to this address when a product or its stock changes in a store, when a WooCommerce, PrestaShop or eBay store gets an order (a Shopify store too, once it lets Meito read its orders), when a change you asked for is applied or fails, and when a stock sync stops by itself. A workspace has one address for live keys and one for test keys; delete the current one to use another. The answer holds the signing secret, shown only once. Shopify and WooCommerce tell Meito of a change, usually within a minute or two. PrestaShop and eBay stores do not, so Meito checks them about every half hour. Other stores' changes arrive when Meito next reads them.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 409: A request with this Idempotency-Key is still running. Retry shortly. Or: This workspace and mode already have an address: delete it first.
       * - 422: This Idempotency-Key was already used with a different request.
       */
      create: (params: WebhooksCreateParams, options?: RequestOptions): Promise<WebhooksCreateResponse> =>
        transport.request({
          method: "POST",
          path: "/v1/webhooks",
          body: params,
          options,
        }),
      /**
       * Delete your webhook address (`POST /v1/webhooks/delete`).
       *
       * Stops the events and drops the ones not delivered yet. A new address gets a new secret.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 404: No address with this ID exists in this workspace and mode.
       * - 409: A request with this Idempotency-Key is still running. Retry shortly.
       * - 422: This Idempotency-Key was already used with a different request.
       */
      delete: (params: WebhooksDeleteParams, options?: RequestOptions): Promise<WebhooksDeleteResponse> =>
        transport.request({
          method: "POST",
          path: "/v1/webhooks/delete",
          body: params,
          options,
        }),
    },
    keys: {
      /**
       * List API keys (`GET /v1/keys`).
       *
       * Lists the workspace's keys of the same mode as the calling key, including revoked ones. Secrets are never returned.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 401: The API key is missing or invalid.
       */
      list: (options?: RequestOptions): Promise<KeysListResponse> =>
        transport.request({
          method: "GET",
          path: "/v1/keys",
          options,
        }),
      /**
       * Create an API key (`POST /v1/keys`).
       *
       * Creates a key of the same mode as the calling key; a test key cannot create a live one. Store the secret when it is returned: it is shown only in this response.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 409: A request with this Idempotency-Key is still running. Retry shortly. Or: The workspace already has the maximum number of active keys of this mode; revoke one first.
       * - 422: This Idempotency-Key was already used with a different request.
       */
      create: (params: KeysCreateParams, options?: RequestOptions): Promise<KeysCreateResponse> =>
        transport.request({
          method: "POST",
          path: "/v1/keys",
          body: params,
          options,
        }),
      /**
       * Revoke an API key (`POST /v1/keys/revoke`).
       *
       * Revokes a key of the same mode as the calling key; it stops working at once. Revoking a revoked key returns it unchanged. A key may revoke itself.
       *
       * Fails with a `MeitoError` whose `status` is:
       * - 400: The request is invalid. See invalid_fields.
       * - 401: The API key is missing or invalid.
       * - 404: No key with this ID exists in this workspace and mode.
       * - 409: A request with this Idempotency-Key is still running. Retry shortly.
       * - 422: This Idempotency-Key was already used with a different request.
       */
      revoke: (params: KeysRevokeParams, options?: RequestOptions): Promise<KeysRevokeResponse> =>
        transport.request({
          method: "POST",
          path: "/v1/keys/revoke",
          body: params,
          options,
        }),
    },
  };
}
