# Releases

One stable tag releases **`@unlocalhosted/dither-icons`** and **https://dithered.dev** from the same commit. The repository is `vijayksingh/dither-icons`. `.github/workflows/ci.yml` checks main pushes and pull requests; `.github/workflows/release.yml` handles `vX.Y.Z` tags. Main pushes do not publish.

The docs import from `dither-icons` and `dither-charts`. The install commands make those names with an npm alias, such as `npm install dither-icons@npm:@unlocalhosted/dither-icons`, so keep the whole command in the docs.

## Normal release

1. Finish and commit the scoped work on `main`; wait for CI to pass.
2. Choose the next unused stable SemVer version. Use a patch for compatible fixes, minor for compatible features, and major for breaking changes. During 0.x, describe any breaking changes explicitly. This workflow rejects prerelease tags.
3. Add the version to `demo/content/changelog.ts`, with every new icon by name. The `/changelog` page and `CHANGELOG.md` are made from it. Run `npm version patch --no-git-tag-version` (or the intended explicit version), then `npm run generate:docs` so generated manifests and references carry the new version. Commit the version, lockfile, and regenerated tracked docs together. Push main and wait for CI.
   If the minor version changed, move the `@unlocalhosted/dither-icons` range in `registry.json` too: `^0.2.3` never installs 0.3.0.
4. Tag that exact commit with the version chosen above: `git tag -a vX.Y.Z -m 'Release vX.Y.Z'`, then `git push origin vX.Y.Z`. Replace `X.Y.Z` with that version. Never reuse or force-move release tags.
5. Follow the **Release** workflow with `gh run list --workflow release.yml` and `gh run watch <run-id> --exit-status`. A successful tag push is not a completed release.
6. Open `https://dithered.dev` in a normal browser and perform the checks in [DEPLOYMENT.md](DEPLOYMENT.md). Report the npm version, source SHA, successful workflow URL, and verified domain.

## What the release verifies

The build job checks that the tag matches both package versions and that its commit belongs to main. It typechecks, runs tests, builds the package and website, checks the seven-file package allowlist, and tests an isolated consumer with actual registry React dependencies. Every icon renders through the installed package, and its public TypeScript declarations compile.

The built tarball, website archive, package integrity, version, and source SHA are passed between jobs as a single GitHub Actions artifact. Publish uses that tarball with npm OIDC. It checks the public registry integrity and `latest`, then repeats the consumer test against the exact published version.

Registry publication can precede availability in the metadata used by `npm install`. The publish job waits up to seven minutes for that public metadata and `latest` (0.3.0 took longer than the three it used to wait) before checking the consumer. A successful publish response alone is insufficient.

Only after npm passes does deployment upload the prepared website to Cloudflare Pages `dither-icons`, branch `main`. The public `/release.json` identifies its package version, commit, and tarball integrity. The final check uses normal DNS and HTTPS, verifies that source SHA, page metadata, sharing PNGs, scripts/styles, and crawler files. A GitHub Release with package artifacts is created after those checks succeed.

## What is on the site

The site builds with [Dither Charts](https://github.com/vijayksingh/dither-charts). Until 0.2.0 is on npm it uses the file in `vendor`, which has the new gooey charts; after that, go back to the npm version and remove the file. When a new version of the charts is out, update the dependency and run `npm run generate:docs`: the prop tables in the chart docs are read from the installed package's types, and the script stops if the docs name a prop that is gone or leave a new one undescribed. The defaults, the keys and the limits are written by hand in `demo/content/chart-docs-pages.ts`, so check those against the new version. The examples are files in `demo/chart-examples`.

`demo/content/live.json` says whether the Components section is served. When it says `false`, there is no page, menu entry, sharing picture or registry file for it, and `npm run generate:registry` deletes the ones left from an earlier build.

The sharing pictures in `public/og` are made by `npm run generate:social` before the tests and again by the build. They aren't in git.

## One-time credentials and bootstrap

- **npm:** first publish requires the owner's interactive 2FA. Publish the reviewed `release/package.tgz`; no bypass token. Then configure its npm **Trusted Publisher**: GitHub Actions; owner `vijayksingh`; repository `dither-icons`; workflow filename `release.yml`; no environment name. Enable direct `npm publish` permission. The workflow uses GitHub-hosted runners, Node 24, npm 12.0.2, and `id-token: write`; no `NPM_TOKEN` is needed. Saving the publisher alone does not prove it works: a successful publish job is required.
- **Cloudflare CI:** repository Actions secret `CLOUDFLARE_API_TOKEN` holds the dedicated token named `dither-icons GitHub Actions Pages`. Its only permission is **Account → Cloudflare Pages → Edit**, scoped to account `e3ae6e5dd1aac7f5d4c1d4aa45c00f83`. It has no client IP filter because GitHub-hosted runners use changing addresses. Only the deploy step receives this secret. Rotate it through Cloudflare and update the encrypted Actions secret; never print it or save it in this repo.
- **Cloudflare manual recovery:** the separate infra credential remains in `/opt/infra/secrets/cloudflare.env` on `vm-agent`, restricted to the infra machine's IP. Use the existing infra wrapper there. Do not reuse this credential in GitHub Actions or relax its IP restriction; Cloudflare rejects other runner addresses with error `9109`. Never ask the owner to paste either token into chat.
- **Domain:** the Pages custom-domain association and proxied apex CNAME must both exist. See [DEPLOYMENT.md](DEPLOYMENT.md).

For the first release only, bootstrap npm with the artifact from the exact tagged source, then configure its trusted publisher and rerun the release. The publish job can accept an existing version only when its integrity matches the build exactly. If they differ, investigate and issue a new version; do not weaken the check.

A successful email login is not proof of permission to publish. If publication returns a 2FA requirement, inspect whether a security key/passkey is actually registered; an account's `auth-and-writes` policy alone is insufficient evidence. Have the owner complete device authentication and save recovery codes privately. Keep CLI login sessions alive during browser verification, check the CLI completion result, and do not start overlapping login attempts or reuse expired codes.

Once the package exists, the trusted publisher can also be configured through the official CLI:

```sh
npx --yes npm@12.0.2 trust github @unlocalhosted/dither-icons \
  --repository vijayksingh/dither-icons --file release.yml --allow-publish --yes
npx --yes npm@12.0.2 trust list @unlocalhosted/dither-icons --json
```

Complete the owner's security-key prompt if requested. These commands configure trust; only a subsequent successful OIDC publication proves the release path works.

## Failure and recovery

Use `gh run view <run-id> --log-failed` to identify the failed job. Fix missing external configuration and use `gh run rerun <run-id> --failed` when the tag and artifacts remain correct. npm publication is immutable: if publish succeeded but deployment failed, rerunning failed jobs resumes deployment from the same artifact without rerunning publication. If the publish job itself is retried, it verifies the existing package's integrity before accepting it.

If a workflow or source fix is needed after publication, commit it and release a new patch version. Do not edit or move the old tag. Old release runs refuse to displace a newer npm `latest`. Site-only emergency recovery may deploy a previously verified website through the infra wrapper, but record the rollback and restore package/site alignment with the next release; never claim its version matches until `/release.json` proves it.

For local preflight: `npm run typecheck`, `npm test`, `npm run build`, `node scripts/release-package.mjs prepare`, and `npm run verify:consumer -- release/package.tgz`. `npm run verify:deployment` checks the live site; set `RELEASE_SHA=<commit>` to require a particular deployed revision. These commands do not publish.

References: [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/), [Cloudflare Direct Upload CI](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/).
