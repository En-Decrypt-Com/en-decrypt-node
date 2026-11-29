# Security policy

## Reporting a vulnerability

Please report security issues **privately** through GitHub: open the
**Security** tab of this repository and choose **Report a vulnerability**.
Do not open a public issue or pull request for a suspected vulnerability.

When you report, please include the SDK version, the language runtime
version, and steps to reproduce. **Never include API keys (`ek_live_…`,
`ek_demo_…`, `ek_test_…`), plaintext personal data, or envelopes from a
production account** in a report, issue, or log.

## Scope

This repository contains a thin HTTP client. It performs no local
cryptography; all encryption happens on the en-decrypt service. Issues in
the en-decrypt service itself are also welcome through the same channel.

## Supported versions

Only the latest released version receives security fixes.
