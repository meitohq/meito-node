import { DEFAULT_BASE_URL, type ErrorBody } from "./generated.js";
import { VERSION } from "./version.js";

/** Options for one call. */
export type RequestOptions = {
  /**
   * The Idempotency-Key of a write. Generated when absent and kept across the SDK's own retries,
   * so a retried write never applies twice. Pass your own to retry safely across processes.
   */
  idempotencyKey?: string;
  /** Your correlation ID, sent as `x-request-id` and echoed by the API. */
  requestId?: string;
  /** Cancels the call, including any wait before a retry. */
  signal?: AbortSignal;
  /** Per-attempt time limit in milliseconds. Defaults to the client's `timeoutMs`. */
  timeoutMs?: number;
  /** Retries after a retryable failure. Defaults to the client's `maxRetries`. */
  maxRetries?: number;
};

export type ClientOptions = {
  /** A Meito API key (`mk_test_…` reaches the sandbox, `mk_live_…` your stores). Defaults to `MEITO_API_KEY`. */
  apiKey?: string;
  /** Defaults to https://api.meito.dev. */
  baseUrl?: string;
  /** A `fetch` implementation; defaults to the global one. */
  fetch?: typeof fetch;
  /** Retries after a retryable failure (network error, timeout, or an error the API marks retryable). Default 2. */
  maxRetries?: number;
  /** Per-attempt time limit in milliseconds. Default 60 000. */
  timeoutMs?: number;
  /**
   * Your app's name and version (`my-app/1.2.0`), sent in User-Agent after the SDK's own
   * `meito-node/<version>`.
   */
  userAgent?: string;
};

export type TransportRequest = {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  query?: Record<string, string | number | boolean | null | undefined>;
  body?: unknown;
  options: RequestOptions | undefined;
};

export type Transport = {
  request<T>(request: TransportRequest): Promise<T>;
};

/**
 * A failed call. API errors carry the API's error body: a stable `code`, whether the same request
 * may succeed if sent again (`retryable`), the fields to fix and a hint for automated callers.
 */
export class MeitoError extends Error {
  /** HTTP status, or null when no response arrived (network failure, timeout, abort). */
  readonly status: number | null;
  readonly code: string;
  readonly retryable: boolean;
  /** Quote it when asking for support. Null when no response arrived. */
  readonly requestId: string | null;
  readonly invalidFields: NonNullable<ErrorBody["invalid_fields"]>;
  readonly agentHint: string | null;
  /** Seconds the API asked to wait (Retry-After), when it did. */
  readonly retryAfter: number | null;

  constructor(init: {
    status: number | null;
    code: string;
    message: string;
    retryable: boolean;
    requestId?: string | null;
    invalidFields?: ErrorBody["invalid_fields"];
    agentHint?: string | null;
    retryAfter?: number | null;
    cause?: unknown;
  }) {
    super(
      init.message,
      init.cause === undefined ? undefined : { cause: init.cause },
    );
    this.name = "MeitoError";
    this.status = init.status;
    this.code = init.code;
    this.retryable = init.retryable;
    this.requestId = init.requestId ?? null;
    this.invalidFields = init.invalidFields ?? [];
    this.agentHint = init.agentHint ?? null;
    this.retryAfter = init.retryAfter ?? null;
  }
}

const MAX_RETRY_WAIT_MS = 60_000;

/** Wait before retry `attempt` (1-based): the API's Retry-After when given, else 0.5 s doubling with jitter, up to 8 s. */
export function retryDelayMs(attempt: number, retryAfter: number | null) {
  if (retryAfter !== null)
    return Math.min(retryAfter * 1000, MAX_RETRY_WAIT_MS);
  const base = Math.min(500 * 2 ** (attempt - 1), 8000);
  return base * (0.75 + Math.random() * 0.5);
}

function envApiKey(): string | undefined {
  const runtime = globalThis as {
    process?: { env?: Record<string, string | undefined> };
  };
  return runtime.process?.env?.MEITO_API_KEY;
}

function retryAfterOf(response: Response): number | null {
  const value = response.headers.get("retry-after");
  if (value === null) return null;
  const seconds = Number(value);
  if (Number.isFinite(seconds) && seconds >= 0) return seconds;
  const date = Date.parse(value);
  return Number.isNaN(date) ? null : Math.max(0, (date - Date.now()) / 1000);
}

function isErrorBody(value: unknown): value is ErrorBody {
  if (value === null || typeof value !== "object") return false;
  const body = value as Record<string, unknown>;
  return (
    typeof body.code === "string" &&
    typeof body.message === "string" &&
    typeof body.retryable === "boolean"
  );
}

async function errorFromResponse(response: Response): Promise<MeitoError> {
  const text = await response.text().catch(() => "");
  let body: unknown = null;
  try {
    body = JSON.parse(text);
  } catch {
    // Not the API's error body (a proxy or platform page); described below.
  }
  const retryAfter = retryAfterOf(response);
  const requestId = response.headers.get("x-request-id");
  if (isErrorBody(body)) {
    return new MeitoError({
      status: response.status,
      code: body.code,
      message: body.message,
      retryable: body.retryable,
      requestId: body.request_id ?? requestId,
      invalidFields: body.invalid_fields,
      agentHint: body.agent_hint ?? null,
      retryAfter,
    });
  }
  return new MeitoError({
    status: response.status,
    code: "unexpected_response",
    message: `The API answered ${response.status} without its error body`,
    retryable: [408, 429, 502, 503, 504].includes(response.status),
    requestId,
    retryAfter,
  });
}

function sleep(ms: number, signal: AbortSignal | undefined) {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal?.reason);
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

/** The HTTP transport every generated method calls. */
export function createTransport(options: ClientOptions = {}): Transport {
  const apiKey = options.apiKey ?? envApiKey();
  if (!apiKey) {
    throw new Error(
      "Meito: pass apiKey or set MEITO_API_KEY. Create a key at https://meito.dev/dashboard.",
    );
  }
  const baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
  const fetchImpl = options.fetch ?? globalThis.fetch;
  if (typeof fetchImpl !== "function") {
    throw new Error("Meito: no fetch available; pass one in options.fetch.");
  }
  const clientRetries = options.maxRetries ?? 2;
  const clientTimeout = options.timeoutMs ?? 60_000;
  const userAgent = [`meito-node/${VERSION}`, options.userAgent?.trim()]
    .filter(Boolean)
    .join(" ");

  async function attempt(
    url: string,
    init: RequestInit,
    timeoutMs: number,
    signal: AbortSignal | undefined,
  ): Promise<Response> {
    const timeout = AbortSignal.timeout(timeoutMs);
    const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;
    try {
      return await fetchImpl(url, { ...init, signal: combined });
    } catch (error) {
      if (signal?.aborted) {
        throw new MeitoError({
          status: null,
          code: "aborted",
          message: "The call was aborted",
          retryable: false,
          cause: error,
        });
      }
      if (timeout.aborted) {
        throw new MeitoError({
          status: null,
          code: "timeout",
          message: `No response within ${timeoutMs} ms`,
          retryable: true,
          cause: error,
        });
      }
      throw new MeitoError({
        status: null,
        code: "connection_error",
        message: "Could not reach the Meito API",
        retryable: true,
        cause: error,
      });
    }
  }

  return {
    async request<T>({
      method,
      path,
      query,
      body,
      options: call = {},
    }: TransportRequest): Promise<T> {
      const url = new URL(`${baseUrl}${path}`);
      for (const [name, value] of Object.entries(query ?? {})) {
        if (value !== undefined && value !== null) {
          url.searchParams.set(name, String(value));
        }
      }
      const headers: Record<string, string> = {
        accept: "application/json",
        authorization: `Bearer ${apiKey}`,
        "user-agent": userAgent,
      };
      if (call.requestId) headers["x-request-id"] = call.requestId;
      if (method !== "GET") {
        // One key for every attempt: a retried write replays instead of applying twice.
        headers["idempotency-key"] =
          call.idempotencyKey ?? globalThis.crypto.randomUUID();
        headers["content-type"] = "application/json";
      }
      const init: RequestInit = {
        method,
        headers,
        ...(method === "GET" ? {} : { body: JSON.stringify(body ?? {}) }),
      };
      const maxRetries = call.maxRetries ?? clientRetries;
      const timeoutMs = call.timeoutMs ?? clientTimeout;

      for (let tries = 0; ; tries++) {
        let failure: MeitoError;
        try {
          const response = await attempt(
            url.toString(),
            init,
            timeoutMs,
            call.signal,
          );
          if (response.ok) return (await response.json()) as T;
          failure = await errorFromResponse(response);
        } catch (error) {
          if (!(error instanceof MeitoError)) throw error;
          failure = error;
        }
        if (!failure.retryable || tries >= maxRetries) throw failure;
        await sleep(retryDelayMs(tries + 1, failure.retryAfter), call.signal);
      }
    },
  };
}

type Page<T> = { data: T[]; next_cursor: string | null };

/**
 * Every item of a paginated list, page after page:
 * `for await (const product of paginate(meito.products.list, { store_id })) { … }`.
 */
export async function* paginate<P extends { cursor?: string } | undefined, T>(
  list: (params: P, options?: RequestOptions) => Promise<Page<T>>,
  params: NoInfer<P>,
  options?: RequestOptions,
): AsyncGenerator<T, void, undefined> {
  let cursor = params?.cursor;
  for (;;) {
    const page = await list(
      (cursor === undefined ? params : { ...params, cursor }) as P,
      options,
    );
    yield* page.data;
    if (page.next_cursor === null) return;
    cursor = page.next_cursor;
  }
}
