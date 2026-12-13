# en-decrypt Node.js / TypeScript SDK

npm: [`@en-decrypt/sdk`](https://www.npmjs.com/package/@en-decrypt/sdk) · Node.js 18+ · ESM-only

Official client for the [en-decrypt](https://en-decrypt.com) named-key **field-level encryption**
API. Use it to encrypt **PII** (Social Security numbers, bank account numbers, email addresses,
medical identifiers) before it reaches your database, without running key management yourself.
It wraps the public HTTP API only: **no local cryptography**, envelopes stay opaque strings.

- Docs: https://en-decrypt.com/docs/
- Node.js quickstart: https://en-decrypt.com/docs/quickstart/node/

## Install

```bash
npm install @en-decrypt/sdk
```

The package is **ESM-only**: `import` works, `require()` does not.

## Quickstart

```ts
import { EnDecrypt } from "@en-decrypt/sdk";

const client = new EnDecrypt({ apiKey: process.env.ENDECRYPT_API_KEY! });

const encrypted = await client.encrypt({ "1": "ssn: 078-05-1120" });
// { "1": "<envelope>" }
const decrypted = await client.decrypt(encrypted);
// { "1": { plaintext: "ssn: 078-05-1120", value: "<envelope>" } }

const { value } = await client.update(encrypted["1"], "ssn: 123-45-6789");
await client.delete(value);
```

Store the envelope string in your own database column; en-decrypt keeps the keys. See the
[Node.js quickstart](https://en-decrypt.com/docs/quickstart/node/) for a complete example and the
[API reference](https://en-decrypt.com/docs/) for limits and status codes.

| Method | HTTP | Billing |
| --- | --- | --- |
| encrypt | `POST /v1/encrypt` | billed |
| decrypt | `POST /v1/decrypt` | free |
| update | `PUT /v1/encrypt` | free |
| update by token | `PUT /v1/encrypt/{token}` | free |
| delete | `DELETE /v1/encrypt` | free |
| delete by token | `DELETE /v1/encrypt/{token}` | free |

Authentication uses a named API key (`ek_live_…`, `ek_demo_…` or `ek_test_…`)
sent as `Authorization: Bearer <key>`. Load it from an environment variable or
a secret manager; never hard-code or log it.

## Configuring the base URL

The base URL includes the `/v1` prefix. The default is **`https://en-decrypt.com/v1`**, the same
host as the website. There is no separate API host.

- Do **not** use `api.en-decrypt.com` or `api.en-decrypt-s.com`. Those are not
  API hosts; Cloudflare may redirect them and HTTP clients drop the
  `Authorization` header across that redirect.
- To target another environment, pass `baseUrl` explicitly (include `/v1`).

```ts
const client = new EnDecrypt({
  apiKey: process.env.ENDECRYPT_API_KEY!,
  baseUrl: "https://en-decrypt.com/v1", // default
  fetch: customFetch, // optional: any fetch-compatible implementation
});
```

## Upgrading from 0.1.x

Versions 0.1.x defaulted to the staging host (`https://en-decrypt-s.com/v1`). From 0.2.0 the default
is production. If you relied on the old default, pass `baseUrl: "https://en-decrypt-s.com/v1"`.

## Errors

Any non-2xx response raises an `EnDecryptError` carrying the HTTP `status`
and the raw response `body`. The message is `en-decrypt HTTP <status>:
<first 200 chars of body>`. Network failures surface as the runtime's normal
I/O error.

```ts
import { EnDecrypt, EnDecryptError } from "@en-decrypt/sdk";

try {
  await client.encrypt({ "1": "hello" });
} catch (err) {
  if (err instanceof EnDecryptError) {
    console.error(err.status); // e.g. 401, 402, 429
  }
  throw err;
}
```

## Development

```bash
npm ci
npm test   # builds with tsc, then runs node --test
```

Tests use a mocked HTTP layer and never call the network.

## Links

- API docs: https://en-decrypt.com/docs/
- Node.js quickstart: https://en-decrypt.com/docs/quickstart/node/
- OpenAPI: `GET https://en-decrypt.com/v1/openapi.json`
- Other languages: [Node](https://github.com/En-Decrypt-Com/en-decrypt-node),
  [Python](https://github.com/En-Decrypt-Com/en-decrypt-python),
  [Java](https://github.com/En-Decrypt-Com/en-decrypt-java),
  [Go](https://github.com/En-Decrypt-Com/en-decrypt-go),
  [.NET](https://github.com/En-Decrypt-Com/en-decrypt-dotnet),
  [PHP](https://github.com/En-Decrypt-Com/en-decrypt-php),
  [Ruby](https://github.com/En-Decrypt-Com/en-decrypt-ruby)
- Security: see [SECURITY.md](SECURITY.md)

Licensed under the MIT License. Use of the en-decrypt API is governed by the en-decrypt Terms of Service at https://en-decrypt.com/terms/.
