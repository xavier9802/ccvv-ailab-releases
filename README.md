# CCVV AILAB Release Center

This repository is reserved for the **public signed release feed only**.

It must never contain platform source code, private candidate artifacts, build logs, SBOMs containing private metadata, secrets, signing keys, tokens, backups, database exports, or customer data.

## Publishing source

GitHub Pages publishes from the `main` branch and repository root. Keep `.nojekyll` and `.ccvv-release-site` in place. Protect `main`; the automated Release System V2.0 creates a PR containing a verified signed envelope, its source-specific update route and immutable history archive.

## Public files

- `index.html`: dynamic release-center landing page. It reads available channel manifests at runtime.
- `stable.json`, `beta.json`, `nightly.json`: latest signed channel envelopes (a missing channel returns 404).
- `<channel>/from-<sequence>.json`: signed update path for a supported installed source sequence.
- `releases/<channel>/<sequence>/<payload-sha256>.json`: immutable signed release history.

A missing channel or source path should return HTTP 404. Do not publish placeholder manifests that could be mistaken for valid releases.

## Expected Pages URL

`https://xavier9802.github.io/ccvv-ailab-releases/`

Enable GitHub Pages using **Deploy from a branch → main → root**.

## Security

Release signatures are verified by the server-side Update Agent against a preconfigured trusted public key and approved OCI repository allowlist. The isolated signer keeps the Ed25519 private key outside GitHub Actions and the public repository. The public feed is not an authorization mechanism by itself; it is only a transport for signed metadata.
