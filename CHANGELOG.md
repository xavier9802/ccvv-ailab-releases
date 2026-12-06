# CCVV AILAB Release Changelog

This changelog records publicly visible release-feed entries. A channel name describes the client distribution feed; a version suffix such as `-alpha.1` describes release maturity.

## Current feed state

- **Stable feed:** `0.4.0-alpha.1`, sequence 3, sourced from sequence 1.
- **Release maturity:** Alpha pre-release. This entry is not a Stable production acceptance claim.
- **Beta feed:** No release published.
- **Nightly feed:** No release published.

The current signed Stable feed is retained for compatibility with existing Update Agent installations. Its signed manifest and immutable archive are not rewritten by the Release Center UI.

## Release Center V2

- Added channel overview and signed manifest status.
- Added release history search and channel filters.
- Added browser-side Ed25519 signature verification when a matching public key is published.
- Added an automatically generated release discovery index.
- Kept the signed envelope, source-specific route and immutable archive as the authoritative update artifacts.
