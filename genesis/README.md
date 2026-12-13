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
