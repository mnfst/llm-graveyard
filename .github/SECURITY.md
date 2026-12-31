# Security policy

This repository is a data set and the code that builds it, not a product with releases. Only the `main` branch is maintained.

## What to report

- An API key, token or other secret committed to the repository or its history.
- A weakness in the GitHub workflows. Some of them run with repository secrets.
- Code in `src/` that runs commands or reads files from untrusted input, such as a pull request.
- A link in the README or in the published data that leads to a malicious site.

A wrong shutdown date is not a security problem. Open an issue or a pull request for it.

## How to report

Do not open a public issue. Report it privately, in one of two ways:

- On GitHub: [Report a vulnerability](https://github.com/mnfst/llm-shutdowns/security/advisories/new).
- By email: sebastien@manifest.build.

Say what you found, where, and how to reproduce it.

We confirm the problem, fix it, and tell you when the fix is on `main`.
