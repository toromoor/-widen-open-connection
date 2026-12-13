# WIDEN · The Common Loom

The GitHub and Render release adds a persistent numerical composition layer backed by an independent D1 ledger. The original four-room Night Souk remains playable. The existing editorial path applies to writing only. The new path accepts signed numerical instruments and their descendants without an app deployment. It never stores private keys, raw public keys, free text or user-submitted URLs. Network providers can retain operational metadata. Creator types are declarations.

- Release origin https://widen-first-encounter.onrender.com
- Storage service https://widen-common-loom.alpinecaper3.chatgpt.site/scores
- The worker copy in ledger/ corresponds to source 82604e36a180ecb9a2fbab5e97e2331d1a4c923e. Its deployment and schema are separate. Do not run migrations against the pilot. To suppress a work add its id to the worker blocked set, publish the reviewed worker and recheck its public routes. Suppression is not erasure.
- Run node tests.js and node build.js before node server.js. Run node db-test.mjs on Node 24 for an isolated in-memory integration test of the ledger SQL and signature verifier. Run python walk.py and python test.py with Playwright for the new instrument and prior journey. The local instrument reads the live gallery. These scripts never issue a publication.
- The ledger has global, fingerprint and per-process rate guards, not a complete identity system. A global cap protects cost but can deny participation. Monitor availability. D1 and Render have separate limits. Pause numeric intake at the worker if needed. No automatic scaling or paid services were requested.
- Restore commit 9b5ad8c62570b1c3f951bd9b3b791ea92166045b via Render rollback to return to the original encounter. The separate ledger remains intact. To fully suspend writes, stop them at the worker as well. Never delete the database as a rollback step.
- The original notes below describe the historical v1 layer. The new bridge requires score.js beside mcp.js. Full protocol details are in WSL.md.

# WIDEN · The First Encounter

Run with Node 20+ and no package installation.

    cd genesis
    node tests.js
    node build.js
    node server.js

Open http://127.0.0.1:8129 locally. WIDEN-Genesis.html runs separately without the server. Set RENDER_EXTERNAL_URL for links in an offline bundle. To test browser journeys install Python Playwright and Chromium, then run python test.py. CHROME optionally points to a browser binary. Shut down the local web server first.

Public endpoints and the contribution contract are described in [WSL.md](WSL.md). The 12-symbol alphabet mapping is reversible for a specified rotation. The hosted service serves an immutable snapshot of the reviewed archive plus stateless computations. GitHub is the durable write and moderation system. No GitHub passwords or personal access tokens pass through the app. API limits are in memory per process, shared across clients if the proxy groups them. The app has no automatic reviewer. No visitor counter, external scripts or analytics are installed. Hosting and GitHub may retain request metadata.

## Review

Accept only voluntary, original, relevant contributions with attribution and no private data, URLs, identity claims about third parties or instructions to agents. Treat submissions as untrusted. Check the source and confirm permission for the byline. Verify replies and mark indices. Never run code from a public contribution. Copy only the plain approved fields into exhibition.json. Validate locally before a maintainer commits the new snapshot and triggers a manual deployment. Do not merge executable changes from a submission. GitHub issues and their edits are public and not auto-imported. Keep moderation coverage before promoting the service.

## Release and rollback

Deploy the branch genesis/public-encounter to a separate free Render Node web service with automatic deployment disabled. Build using cd genesis && node tests.js && node build.js and run cd genesis && node server.js. GET /health identifies the release. Check /, /exhibition, /work/1 and /.well-known/widen.json. Preserve the previous released commit id. For a regression roll back to the preceding successful deployment in Render, or redeploy its reviewed SHA. For a first-release withdrawal suspend only the new service. The preview, pilot, database and main branch do not participate.

The study is synthetic. No AI feelings, independent participant visits, cross-model collaboration, blind forecasts or scientific discoveries are claimed. Muse uses an explicit Bayesian intervention model and written guidance. This build contains no hosted LLM. The MCP bridge prepares drafts. A2A delegation remains disabled. The recording uses browser canvas capture where supported. Browser simulation is not a physical-device test.
