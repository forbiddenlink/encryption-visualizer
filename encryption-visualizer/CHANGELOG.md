# Changelog

## [1.7.2](https://github.com/forbiddenlink/encryption-visualizer/compare/encryption-visualizer-v1.7.1...encryption-visualizer-v1.7.2) (2026-12-28)


### Bug Fixes

* **pwa:** offer install after the first page, not on arrival ([#173](https://github.com/forbiddenlink/encryption-visualizer/issues/173)) ([93e3b66](https://github.com/forbiddenlink/encryption-visualizer/commit/93e3b660436d020667aeca79840b577bec676a95))

## [1.7.1](https://github.com/forbiddenlink/encryption-visualizer/compare/encryption-visualizer-v1.7.0...encryption-visualizer-v1.7.1) (2026-12-26)


### Bug Fixes

* tag PostHog events with the app name ([#171](https://github.com/forbiddenlink/encryption-visualizer/issues/171)) ([dd7d7d1](https://github.com/forbiddenlink/encryption-visualizer/commit/dd7d7d13796e444cbc6afb7cb965368d21a56dd7))

## [1.7.0](https://github.com/forbiddenlink/encryption-visualizer/compare/encryption-visualizer-v1.6.0...encryption-visualizer-v1.7.0) (2026-12-22)


### Features

* add the Secret Machine, a key exchange two people can crank ([#168](https://github.com/forbiddenlink/encryption-visualizer/issues/168)) ([2d5d984](https://github.com/forbiddenlink/encryption-visualizer/commit/2d5d9840e69e3a86d308763da9cbabef1af51cc7))

## [1.6.0](https://github.com/forbiddenlink/encryption-visualizer/compare/encryption-visualizer-v1.5.0...encryption-visualizer-v1.6.0) (2026-12-22)


### Features

* let learners work through AES and RSA, and correct lesson facts ([#165](https://github.com/forbiddenlink/encryption-visualizer/issues/165)) ([f67af4e](https://github.com/forbiddenlink/encryption-visualizer/commit/f67af4eca1e812333f5437008dd8005de31e8e99))


### Bug Fixes

* enforce the security policy and use secure randomness in ECC ([#167](https://github.com/forbiddenlink/encryption-visualizer/issues/167)) ([a3619ad](https://github.com/forbiddenlink/encryption-visualizer/commit/a3619ad04dcf24c698a952596cbe9fa3fe04b963))

## [1.5.0](https://github.com/forbiddenlink/encryption-visualizer/compare/encryption-visualizer-v1.4.3...encryption-visualizer-v1.5.0) (2026-12-14)


### Features

* add Study 00 opener explaining what runs on cryptography ([#147](https://github.com/forbiddenlink/encryption-visualizer/issues/147)) ([402abb1](https://github.com/forbiddenlink/encryption-visualizer/commit/402abb1413772e8d6709cbd56ec9c1d020f4d030))
* **block-modes:** add an interactive ECB image leak demo ([#149](https://github.com/forbiddenlink/encryption-visualizer/issues/149)) ([a6abef3](https://github.com/forbiddenlink/encryption-visualizer/commit/a6abef300eb26f7b1f50fda0e3d8fdb733a27699))
* **eve:** turn the Eve panel into an interactive wiretap ([#151](https://github.com/forbiddenlink/encryption-visualizer/issues/151)) ([f2dbcfd](https://github.com/forbiddenlink/encryption-visualizer/commit/f2dbcfdac60b2b321ea647d53531ed8c60a4e30f))
* **learning:** add 'What Eve can see' panel to TLS, DH and block mode lessons ([#146](https://github.com/forbiddenlink/encryption-visualizer/issues/146)) ([f7752db](https://github.com/forbiddenlink/encryption-visualizer/commit/f7752db871c1b4408c02c2f114ef19baac49cf4a))
* **lesson:** add a post-quantum lesson on what quantum computers break ([#148](https://github.com/forbiddenlink/encryption-visualizer/issues/148)) ([8f09ce0](https://github.com/forbiddenlink/encryption-visualizer/commit/8f09ce07a7f7c90cac82714bd3fa49eb778012f6))
* **post-quantum:** make the triage board interactive ([#154](https://github.com/forbiddenlink/encryption-visualizer/issues/154)) ([92c78d4](https://github.com/forbiddenlink/encryption-visualizer/commit/92c78d476b14da441f345d40cb237f8418a86b95))
* **signatures:** let learners hunt for a forgery against their own signature ([#144](https://github.com/forbiddenlink/encryption-visualizer/issues/144)) ([b54395d](https://github.com/forbiddenlink/encryption-visualizer/commit/b54395df01c3f980bdd3064dc465e8d056f41d70))
* **signatures:** make the forgery hunt a live race ([#153](https://github.com/forbiddenlink/encryption-visualizer/issues/153)) ([ca120a6](https://github.com/forbiddenlink/encryption-visualizer/commit/ca120a6e7ee9237b4dbba637778d4014d7ecc83a))
* **why:** let learners remove a lock and see what breaks ([#150](https://github.com/forbiddenlink/encryption-visualizer/issues/150)) ([356d5c0](https://github.com/forbiddenlink/encryption-visualizer/commit/356d5c0537150efd242f65d6cb0f55482a1753c0))


### Bug Fixes

* **compare:** give algorithm series a palette that fits the atlas ([#157](https://github.com/forbiddenlink/encryption-visualizer/issues/157)) ([b5ef8a3](https://github.com/forbiddenlink/encryption-visualizer/commit/b5ef8a3812936b257324501ca35fc2b3a583995d))
* **eve:** set missed predictions apart from correct ones ([#152](https://github.com/forbiddenlink/encryption-visualizer/issues/152)) ([1fb8f2a](https://github.com/forbiddenlink/encryption-visualizer/commit/1fb8f2a8ce862a5c52e4fe499259405c9e87b9d1))
* **home:** number and order lesson cards from the lesson catalog ([#142](https://github.com/forbiddenlink/encryption-visualizer/issues/142)) ([fafd2f6](https://github.com/forbiddenlink/encryption-visualizer/commit/fafd2f6e59c39c3f2f88da1d47f426feb5edd796))
* **lessons:** draw step markers in the site accent ([#155](https://github.com/forbiddenlink/encryption-visualizer/issues/155)) ([c345683](https://github.com/forbiddenlink/encryption-visualizer/commit/c345683787bd99a73a58e0ebb81e3035d95a0bb5))
* **tls,dh:** use the site accent for empty-state icons and start buttons ([#145](https://github.com/forbiddenlink/encryption-visualizer/issues/145)) ([2fe17e3](https://github.com/forbiddenlink/encryption-visualizer/commit/2fe17e3e4df7a90d48f485f3890b0201a19c362f))
* **ui:** move leftover stock colors onto the site tokens ([#156](https://github.com/forbiddenlink/encryption-visualizer/issues/156)) ([2220920](https://github.com/forbiddenlink/encryption-visualizer/commit/2220920c64a476e5d3cad95086afb856f5fca700))

## [1.4.3](https://github.com/forbiddenlink/encryption-visualizer/compare/encryption-visualizer-v1.4.2...encryption-visualizer-v1.4.3) (2026-12-13)


### Bug Fixes

* **pwa:** stop the install toast covering content on small screens ([#139](https://github.com/forbiddenlink/encryption-visualizer/issues/139)) ([712adb3](https://github.com/forbiddenlink/encryption-visualizer/commit/712adb3023099297c46d26b49d6aa83f40e1e924))

## [1.4.2](https://github.com/forbiddenlink/encryption-visualizer/compare/encryption-visualizer-v1.4.1...encryption-visualizer-v1.4.2) (2026-12-09)


### Bug Fixes

* **deps:** raise minimatch override floor to the patched release ([#137](https://github.com/forbiddenlink/encryption-visualizer/issues/137)) ([e104f6d](https://github.com/forbiddenlink/encryption-visualizer/commit/e104f6ddb88c425640c14538f2cfbb43f113ad77))

## [1.4.1](https://github.com/forbiddenlink/encryption-visualizer/compare/encryption-visualizer-v1.4.0...encryption-visualizer-v1.4.1) (2026-12-07)


### Bug Fixes

* **deps:** repair lockfile after back-to-back Renovate merges ([#133](https://github.com/forbiddenlink/encryption-visualizer/issues/133)) ([84bfbc6](https://github.com/forbiddenlink/encryption-visualizer/commit/84bfbc668a8956d75117d047f0e61c8efff30844))

## [1.4.0](https://github.com/forbiddenlink/encryption-visualizer/compare/encryption-visualizer-v1.3.0...encryption-visualizer-v1.4.0) (2026-12-03)


### Features

* add Sentry error reporting ([#125](https://github.com/forbiddenlink/encryption-visualizer/issues/125)) ([32841ca](https://github.com/forbiddenlink/encryption-visualizer/commit/32841cab1427e7695cfdb2162c3bfb5f5652db04))

## [1.3.0](https://github.com/forbiddenlink/encryption-visualizer/compare/encryption-visualizer-v1.2.2...encryption-visualizer-v1.3.0) (2026-12-02)


### Features

* add llms.txt so AI assistants can cite the site ([#123](https://github.com/forbiddenlink/encryption-visualizer/issues/123)) ([7eadfc3](https://github.com/forbiddenlink/encryption-visualizer/commit/7eadfc3aaf027e5c7f418266a3363a22b8fe2f1e))

## [1.2.2](https://github.com/forbiddenlink/encryption-visualizer/compare/encryption-visualizer-v1.2.1...encryption-visualizer-v1.2.2) (2026-12-02)


### Bug Fixes

* **deps:** patch transitive minimatch and terser ([#121](https://github.com/forbiddenlink/encryption-visualizer/issues/121)) ([53ffe06](https://github.com/forbiddenlink/encryption-visualizer/commit/53ffe06efe62a8b54203b6e0dabb90f08f2f3b23))

## [1.2.1](https://github.com/forbiddenlink/encryption-visualizer/compare/encryption-visualizer-v1.2.0...encryption-visualizer-v1.2.1) (2026-12-01)


### Bug Fixes

* **mobile:** raise 390px text to 16px and tap targets to 24px+ ([#119](https://github.com/forbiddenlink/encryption-visualizer/issues/119)) ([591dd27](https://github.com/forbiddenlink/encryption-visualizer/commit/591dd274faf34263e70bbc2b543cdf1f5684682d))

## [1.2.0](https://github.com/forbiddenlink/encryption-visualizer/compare/encryption-visualizer-v1.1.7...encryption-visualizer-v1.2.0) (2026-11-30)


### Features

* **seo:** prerender per-route HTML at build time ([#116](https://github.com/forbiddenlink/encryption-visualizer/issues/116)) ([47a3a09](https://github.com/forbiddenlink/encryption-visualizer/commit/47a3a09ac3bd7afca7042e0d2f0fc0688763bc0a))

## [1.1.7](https://github.com/forbiddenlink/encryption-visualizer/compare/encryption-visualizer-v1.1.6...encryption-visualizer-v1.1.7) (2026-11-27)


### Bug Fixes

* /learn horizontal overflow and 15-byte sample AES key ([#109](https://github.com/forbiddenlink/encryption-visualizer/issues/109)) ([42473ee](https://github.com/forbiddenlink/encryption-visualizer/commit/42473ee82a742e56aef0faefc5eb2194bcfae11b))

## [1.1.6](https://github.com/forbiddenlink/encryption-visualizer/compare/encryption-visualizer-v1.1.5...encryption-visualizer-v1.1.6) (2026-11-23)


### Bug Fixes

* preserve offline assets with patched glob matching ([#102](https://github.com/forbiddenlink/encryption-visualizer/issues/102)) ([5c60c7b](https://github.com/forbiddenlink/encryption-visualizer/commit/5c60c7b803aeedb04d5d4c6967a243eb2e33b73b))

## [1.1.5](https://github.com/forbiddenlink/encryption-visualizer/compare/encryption-visualizer-v1.1.4...encryption-visualizer-v1.1.5) (2026-11-15)


### Bug Fixes

* **seo:** return a real 404 for unknown paths instead of serving the app with 200 ([#94](https://github.com/forbiddenlink/encryption-visualizer/issues/94)) ([64f9589](https://github.com/forbiddenlink/encryption-visualizer/commit/64f9589ef72b3441e780faa1ae187a2866530d32))

## [1.1.4](https://github.com/forbiddenlink/encryption-visualizer/compare/encryption-visualizer-v1.1.3...encryption-visualizer-v1.1.4) (2026-11-15)


### Bug Fixes

* **seo:** per-route title, description and canonical; real paths in sitemap ([#92](https://github.com/forbiddenlink/encryption-visualizer/issues/92)) ([19d135f](https://github.com/forbiddenlink/encryption-visualizer/commit/19d135fcc42bccfc07fb51518db6d30398ced95f))

## [1.1.3](https://github.com/forbiddenlink/encryption-visualizer/compare/encryption-visualizer-v1.1.2...encryption-visualizer-v1.1.3) (2026-11-11)


### Bug Fixes

* **deps:** pin patched transitive versions for open Dependabot alerts ([#89](https://github.com/forbiddenlink/encryption-visualizer/issues/89)) ([3735472](https://github.com/forbiddenlink/encryption-visualizer/commit/3735472c4c9b78870aa2ac52e22da03a8e07679a))

## [1.1.2](https://github.com/forbiddenlink/encryption-visualizer/compare/encryption-visualizer-v1.1.1...encryption-visualizer-v1.1.2) (2026-11-04)


### Bug Fixes

* **router:** add a 404 catch-all route ([#83](https://github.com/forbiddenlink/encryption-visualizer/issues/83)) ([43bde63](https://github.com/forbiddenlink/encryption-visualizer/commit/43bde630423b7c6ec5339a15d041186189c706b9))

## [1.1.1](https://github.com/forbiddenlink/encryption-visualizer/compare/encryption-visualizer-v1.1.0...encryption-visualizer-v1.1.1) (2026-10-21)


### Bug Fixes

* **seo:** stop disallowing /_next/ so Googlebot can render pages ([#71](https://github.com/forbiddenlink/encryption-visualizer/issues/71)) ([b8e487c](https://github.com/forbiddenlink/encryption-visualizer/commit/b8e487c7698001686b7cfe4d423fc1b7aef2bf97))

## [1.1.0](https://github.com/forbiddenlink/encryption-visualizer/compare/encryption-visualizer-v1.0.3...encryption-visualizer-v1.1.0) (2026-10-15)


### Features

* connect every cryptography lesson to a working learning journey ([76f7b91](https://github.com/forbiddenlink/encryption-visualizer/commit/76f7b91e790255fb6e7c0484505a183c0a1812c8))
* make cryptography learning easier to discover and navigate ([cf4995f](https://github.com/forbiddenlink/encryption-visualizer/commit/cf4995f5fd491d77188aed66669e25ef641ff673))
* make cryptography lessons accurate and spacious across devices ([05f53de](https://github.com/forbiddenlink/encryption-visualizer/commit/05f53de2020536b3be7f0a076f5054ff96339928))
* unify visual assets, favicons, and social cards under atlas aesthetic ([7673f33](https://github.com/forbiddenlink/encryption-visualizer/commit/7673f333a5f19f94913fe84e518a2c9e1bec40a7))
* upgrade cryptography learning with an expansive visual atlas ([eaaf3d8](https://github.com/forbiddenlink/encryption-visualizer/commit/eaaf3d8ace2af414f538c51c847c59d68c55e144))


### Bug Fixes

* keep learning accessible and stable during loading ([1c07d3a](https://github.com/forbiddenlink/encryption-visualizer/commit/1c07d3a999629e6fd273a65b1bafc8c000f96cd7))
* make cryptography lessons accurate and learning flows recoverable ([76c6595](https://github.com/forbiddenlink/encryption-visualizer/commit/76c65950cf6c186ba68d1ccb7300ceeb79eb8303))
* remove biased and predictable randomness from cryptography demos ([d71bb80](https://github.com/forbiddenlink/encryption-visualizer/commit/d71bb80a7c6dc511360dc9dd3b105a29b788385b))

## [1.0.3](https://github.com/forbiddenlink/encryption-visualizer/compare/encryption-visualizer-v1.0.2...encryption-visualizer-v1.0.3) (2026-09-19)


### Bug Fixes

* **seo:** stop advertising cryptoviz.app, an unowned domain ([#48](https://github.com/forbiddenlink/encryption-visualizer/issues/48)) ([aceae25](https://github.com/forbiddenlink/encryption-visualizer/commit/aceae254cd5ab48afe28abe87c4af46bfb851f84))

## [1.0.2](https://github.com/forbiddenlink/encryption-visualizer/compare/encryption-visualizer-v1.0.1...encryption-visualizer-v1.0.2) (2026-09-10)


### Bug Fixes

* **deps:** override fast-uri to &gt;=3.1.6 &lt;4 to clear 4 high alerts ([#46](https://github.com/forbiddenlink/encryption-visualizer/issues/46)) ([6012075](https://github.com/forbiddenlink/encryption-visualizer/commit/6012075c3045affe6ab0a1569d2a0d6a47488cc7))

## [1.0.1](https://github.com/forbiddenlink/encryption-visualizer/compare/encryption-visualizer-v1.0.0...encryption-visualizer-v1.0.1) (2026-09-02)


### Bug Fixes

* **deps:** give every resolution override an upper bound ([7028006](https://github.com/forbiddenlink/encryption-visualizer/commit/702800686de864b8ae01feffe417f9e85b0fc050))
* **security:** pin transitive dependencies flagged by Dependabot ([808925e](https://github.com/forbiddenlink/encryption-visualizer/commit/808925ead5e5c586dae82959535bfaa7ffb21cf2))

## 1.0.0 (2026-08-29)


### Features

* add 6 new algorithms, learning paths, quiz upgrade, PWA, and UX polish ([e37241a](https://github.com/forbiddenlink/encryption-visualizer/commit/e37241aa86cd3e34352da7b07a1482dd5e630bb0))
* add routing, new algorithms, progress tracking, comparison mode, and SEO ([f140a40](https://github.com/forbiddenlink/encryption-visualizer/commit/f140a40359f1e5c68f44fdec47eeb58e3b72d563))
* apply cyber lab visual enhancements, animations, and new branding assets ([4d4bf03](https://github.com/forbiddenlink/encryption-visualizer/commit/4d4bf0375c16f5d28cf8fb655f29c5f982b09738))
* **homepage:** add animated Cipher Lab centerpiece ([c8be3d4](https://github.com/forbiddenlink/encryption-visualizer/commit/c8be3d4e47c8a0ae62365c04e1b100d3b88106e6))
* wire comparison charts, playgrounds, and expand quiz coverage ([844f381](https://github.com/forbiddenlink/encryption-visualizer/commit/844f381d0f6b5bb593d4f554dd30ec3f1dd32ddb))


### Bug Fixes

* **ci:** add --legacy-peer-deps to Vercel build install ([d4f5c1b](https://github.com/forbiddenlink/encryption-visualizer/commit/d4f5c1b6b1700c2e6973b23f2788289e4d2ebc39))
* **ci:** commit package-lock.json for deterministic Vercel npm install ([e6f8daf](https://github.com/forbiddenlink/encryption-visualizer/commit/e6f8daf003aa0b03a31ebd2ef2d0c60da7d9dd41))
* **deps:** add pnpm-workspace overrides for esbuild security patch ([2649284](https://github.com/forbiddenlink/encryption-visualizer/commit/2649284c161ff3ac7970e9b36061a7902c34a010))
* **deps:** pin pnpm@10, keep esbuild override in package.json ([c8afc95](https://github.com/forbiddenlink/encryption-visualizer/commit/c8afc95f6730a299921fbefed3efe7b7f50b5390))
* override picomatch to ^4.0.4 to patch security advisory ([26d0fd1](https://github.com/forbiddenlink/encryption-visualizer/commit/26d0fd1f8324837a59ca5be61efe310bccd56e6d))
* resolve build errors for Vercel deployment ([400596e](https://github.com/forbiddenlink/encryption-visualizer/commit/400596ea723b1608b2a053818967e146d0d7df4c))
* sec sweep v3 tier 2 - pin minimatch/protobufjs/serialize-javascript ([#5](https://github.com/forbiddenlink/encryption-visualizer/issues/5)) ([96d8842](https://github.com/forbiddenlink/encryption-visualizer/commit/96d88425dfeb5d9377aafcb17586e47a9a621b73))
