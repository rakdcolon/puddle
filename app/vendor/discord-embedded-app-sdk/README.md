# Discord Embedded App SDK

Puddle uses Discord's MIT-licensed SDK 2.5.0 at Git commit `14264eccbf9e68d5d58c1aadbc7579e003e0dce6`. The published package embeds Zod 3, which is affected by a memory-exhaustion advisory. This local build uses Zod 4.6.7 for runtime validation. The app lockfile pins the registry dependency and verifies the SDK archive's SHA-512 integrity. [Discord issue #397](https://github.com/discord/embedded-app-sdk/issues/397) · [Zod advisory](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5)

`zod4.patch` backports the schema migration reviewed at commit `bcc2866306987c7e7ef88b5b9a0d4be91557f6e0` onto the released SDK. It updates the old scope enumeration to use Zod's public API and configures Rollup to import declared dependencies, including Zod and tslib. The archive includes Discord's original license. An official SDK release containing the fix can replace this package. [Discord SDK v2.5.0](https://github.com/discord/embedded-app-sdk/tree/v2.5.0) · [Schema migration](https://github.com/discord/embedded-app-sdk/pull/396)

## Rebuild and verify

Use Node 22.23.2, npm 10.9.8 and a fresh checkout with LF line endings. Run the following from a temporary directory, supplying the absolute path to the adjacent patch. On Windows, set `HUSKY=0` in the shell environment to skip local Git hook installation.

```sh
git -c core.autocrlf=false clone --no-checkout --branch v2.5.0 --single-branch https://github.com/discord/embedded-app-sdk.git sdk
cd sdk
git -c core.autocrlf=false checkout --detach 14264eccbf9e68d5d58c1aadbc7579e003e0dce6
git -c core.autocrlf=false apply /absolute/path/to/zod4.patch
npm ci --ignore-scripts --no-audit --fund=false
npm run lint:ts
npm test -- --runInBand
npm pack --silent
node -e "const fs = require('node:fs'), crypto = require('node:crypto'); console.log(crypto.createHash('sha256').update(fs.readFileSync('discord-embedded-app-sdk-2.5.0-puddle.1.tgz')).digest('hex'))"
```

Expected SHA-256 for the 100,224-byte archive is `0ef33ffbb50865ace148699db0141c59e5dc25a1c231a8e33db90776d3deaa08`.
