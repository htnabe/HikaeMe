# Troubleshooting

This page collects common setup and development issues for HikaeMe.

## Issue: `hugo mod get -u` fails with "module not found"

Solution:

1. Ensure your site configuration has the correct module import path: `github.com/htnabe/HikaeMe/v3` for v3.x.x or `github.com/htnabe/HikaeMe/v2` for v2.x.x.
2. If you use split config files, check `config/_default/module.yaml` instead of a single `hugo.yaml`.
3. Try clearing the cache:

```bash
hugo mod clean
rm -f go.sum
hugo mod tidy
hugo mod get -u
```

## Issue: Hugo cannot run `tailwindcss`

In v3, add `^tailwindcss$` to the site's `security.exec.allow` without removing existing entries. Run `hugo mod npm pack` and `npm install` from the site directory to install the CLI, including dev dependencies. See the [v3 migration steps](./getting-started.en.md#upgrade-from-v2-to-v3) for the full configuration.

## Issue: `npm install` fails

Solution:

1. Ensure Node.js is installed: `node --version` (must match the version specified in `package.json`, currently >=26.0.0).
2. Clear npm cache:

```bash
npm cache clean --force
npm install
```

3. If issues persist, check whether `package.json` was generated:

```bash
ls package.json
```

## Issue: `hugo server` shows blank page or missing theme files

Solution:

1. Verify module is downloaded:

```bash
hugo mod verify
```

If the command reports missing or corrupted modules, run `hugo mod get -u` again.

2. Check for import errors:

```bash
hugo mod clean
hugo mod get -u
```

## Issue: Permission denied when running npm commands

Solution:

```bash
# Recommended: use a Node version manager to avoid global permission issues
# - nvm: https://github.com/nvm-sh/nvm
# - fnm: https://github.com/Schniz/fnm
#
# For more options and background, see:
# https://docs.npmjs.com/resolving-eacces-permissions-errors-when-installing-packages-globally
```