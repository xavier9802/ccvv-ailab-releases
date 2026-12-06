# CCVV AILAB Release Center

The official public release center for CCVV AILAB. GitHub Pages publishes this repository from the `main` branch root.

## Public experience

- `index.html`, `styles.css`, `app.js`: responsive release center with channel overview, release history, search and channel filters.
- `release-index.json`: generated discovery index for the UI. It is metadata only and is never an installation authorization source.
- `stable.json`, `beta.json`, `nightly.json`: latest signed channel envelopes. A missing channel returns 404.
- `<channel>/from-<sequence>.json`: signed source-specific update path for supported installed sequences.
- `releases/<channel>/<sequence>/<payload-sha256>.json`: immutable signed release history.
- `keys/<key-id>.pem`: public Ed25519 verification key. Public keys are safe to distribute; private signing keys must never enter this repository.

The release center verifies available Ed25519 signatures in the browser when the matching public key has been published. The Update Agent remains authoritative and independently checks signature, key ID, expiry, channel, source sequence, anti-replay state and approved OCI repository digests.

## Automated publishing

The protected Release System V2.0 workflow:
1. builds and tests the candidate;
2. obtains a protected short-lived OIDC identity;
3. requests a signature from the isolated signer;
4. verifies the signed envelope using the Update Agent verifier;
5. stages the latest feed, source route and immutable archive;
6. generates `release-index.json` from validated archive paths and verifies the archive digest, latest pointer and source route;
7. publishes the signed envelope, index and public key through a reviewed release PR;
8. verifies the exact public bytes after GitHub Pages deployment.

A release-index update is a convenience for browsing only. Clients must never install a version based on the index without fetching and verifying its signed envelope.

## Initial feed state

The current Stable channel contains signed pre-release `0.4.0-alpha.1`, sequence 3, sourced from sequence 1. It is not a claim that a Stable production release has been completed. Beta and Nightly have no published entries yet.

## Security

This public repository may contain only the static release center, public Ed25519 keys, signed release envelopes, discovery metadata and public release notes. Never publish source code, private candidate artifacts, SBOMs with private metadata, signing keys, GitHub tokens, backups, database exports or customer data.

## Pages URL

https://xavier9802.github.io/ccvv-ailab-releases/
