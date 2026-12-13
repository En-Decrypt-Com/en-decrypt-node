# Changelog

All notable changes to this project are documented here. This project follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

- Moved from the private en-decrypt backend monorepo (`sdk/typescript`) into this standalone repository. Source unchanged; added unit tests and CI.

## [0.2.0] - 2026-12-13

- **Default API base URL is now production:** https://en-decrypt.com/v1 (was the staging host https://en-decrypt-s.com/v1). Pass the base URL explicitly to keep targeting staging.
- Package description, keywords and README now describe the field-level encryption API for PII and link the docs and quickstart.
- Package metadata links the public repository; the private backend repository link is removed.

## [0.1.2] - 2026-11-10

- Version bump alongside the Python SDK User-Agent fix.

## [0.1.0] - 2026-11-09

- Initial release: `encrypt`, `decrypt`, `update`, `updateByToken`, `delete`, `deleteByToken`; typed `EnDecryptError`.
