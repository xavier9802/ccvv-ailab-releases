# CCVV AILAB Release Center

This repository is reserved for the **public release feed only**.

It must never contain platform source code, private candidate artifacts, build logs, SBOMs containing private metadata, secrets, signing keys, tokens, backups, database exports, or customer data.

## Publishing source

GitHub Pages is intended to publish from the `main` branch and repository root. Keep `.nojekyll` in place. Protect `main` and publish only reviewed, signed release manifests through an authorized pull request.

## Public files

- `index.html`: release center landing page.
- `stable.json`: latest signed stable release envelope (created only after a real release is signed).
- `stable/from-<sequence>.json`: signed update path for a supported source sequence.
- `releases/stable/<sequence>/<payload-sha256>.json`: immutable signed release history.
- `beta.json` and beta paths: only when the beta channel is explicitly enabled.

A missing channel or source path should return HTTP 404. Do not publish placeholder manifests that could be mistaken for valid releases.

## Expected Pages URL

`https://xavier9802.github.io/ccvv-ailab-releases/`

The URL is not active until repository visibility and GitHub Pages settings are configured.

## Security

Release signatures are verified by the server-side Update Agent against a preconfigured trusted public key and approved OCI repository allowlist. The private signing key stays offline. The public feed is not an authorization mechanism by itself; it is only a transport for signed metadata.
