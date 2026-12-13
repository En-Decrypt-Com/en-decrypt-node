export type BaseUrl = "https://en-decrypt.com/v1" | (string & {});

export interface EnDecryptOptions {
  /** Named API key: ek_live_… / ek_demo_… / ek_test_… */
  apiKey: string;
  /**
   * API base including the /v1 prefix.
   * Default: https://en-decrypt.com/v1 (production, same host as the website).
   * Pass explicitly to target another environment.
   * Do not use api.en-decrypt.com / api.en-decrypt-s.com (308 stopgap drops Authorization).
   */
  baseUrl?: BaseUrl;
  /** Optional fetch implementation (Node 18+ / browsers provide global fetch). */
  fetch?: typeof fetch;
}

export class EnDecryptError extends Error {
  readonly status: number;
  readonly body: string;

  constructor(status: number, body: string) {
    super(`en-decrypt HTTP ${status}: ${body.slice(0, 200)}`);
    this.name = "EnDecryptError";
    this.status = status;
    this.body = body;
  }
}

export type EncryptBatch = Record<string, string>;
export type DecryptBatch = Record<string, string>;
export type DecryptResult = Record<string, { plaintext: string; value: string }>;

/**
 * Thin client for named-key crypto. No local cryptography — envelopes stay opaque.
 */
export class EnDecrypt {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;

  constructor(options: EnDecryptOptions) {
    if (!options.apiKey) {
      throw new Error("apiKey is required");
    }
    this.apiKey = options.apiKey;
    this.baseUrl = (options.baseUrl ?? "https://en-decrypt.com/v1").replace(/\/$/, "");
    this.fetchImpl = options.fetch ?? fetch;
  }

  /** POST /v1/encrypt — billed */
  encrypt(batch: EncryptBatch): Promise<EncryptBatch> {
    return this.request<EncryptBatch>("POST", "/encrypt", batch);
  }

  /** POST /v1/decrypt — free */
  decrypt(batch: DecryptBatch): Promise<DecryptResult> {
    return this.request<DecryptResult>("POST", "/decrypt", batch);
  }

  /** PUT /v1/encrypt — free in-place replace */
  update(value: string, plaintext: string): Promise<{ value: string }> {
    return this.request<{ value: string }>("PUT", "/encrypt", { value, plaintext });
  }

  /** PUT /v1/encrypt/{token} — free */
  updateByToken(token: string, plaintext: string): Promise<{ value: string }> {
    return this.request<{ value: string }>("PUT", `/encrypt/${encodeURIComponent(token)}`, {
      plaintext,
    });
  }

  /** DELETE /v1/encrypt — free */
  delete(value: string): Promise<unknown> {
    return this.request("DELETE", "/encrypt", { value });
  }

  /** DELETE /v1/encrypt/{token} — free */
  deleteByToken(token: string): Promise<unknown> {
    return this.request("DELETE", `/encrypt/${encodeURIComponent(token)}`);
  }

  private async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const res = await this.fetchImpl(`${this.baseUrl}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    if (!res.ok) {
      throw new EnDecryptError(res.status, text);
    }
    if (!text) {
      return undefined as T;
    }
    return JSON.parse(text) as T;
  }
}

export default EnDecrypt;
