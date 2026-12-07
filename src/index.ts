import {
  type ClientOptions,
  type RequestOptions,
  createTransport,
  paginate,
} from "./core.js";
import { createResources } from "./generated.js";

export {
  type ClientOptions,
  MeitoError,
  type RequestOptions,
  paginate,
  retryDelayMs,
} from "./core.js";
export * from "./generated.js";
export { VERSION } from "./version.js";

type Resources = ReturnType<typeof createResources>;

/**
 * The Meito API client. Every resource and method comes from the API's OpenAPI document:
 * `meito.products.list({ store_id })` is `GET /v1/products`.
 *
 * ```ts
 * import { Meito } from "@meitohq/node";
 * const meito = new Meito({ apiKey: process.env.MEITO_API_KEY });
 * const { data: stores } = await meito.stores.list();
 * ```
 */
// The interface merges the generated resources into the class's type; the constructor assigns them.
export interface Meito extends Resources {}
// biome-ignore lint/suspicious/noUnsafeDeclarationMerging: the merge types the generated resources.
export class Meito {
  constructor(options: ClientOptions = {}) {
    Object.assign(this, createResources(createTransport(options)));
  }

  /** Every item of a paginated list, page after page. */
  paginate<P extends { cursor?: string } | undefined, T>(
    list: (
      params: P,
      options?: RequestOptions,
    ) => Promise<{ data: T[]; next_cursor: string | null }>,
    params: NoInfer<P>,
    options?: RequestOptions,
  ): AsyncGenerator<T, void, undefined> {
    return paginate(list, params, options);
  }
}
