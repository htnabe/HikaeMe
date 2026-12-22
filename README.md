![theme thumbnail](https://raw.githubusercontent.com/htnabe/HikaeMe/dev/images/tn.png)

# HikaeMe

A simple theme that displays only the bare minimum of elements readers need.

## Documentation Index

### Guidance (for HikaeMe users)

- [English](./docs/guidance/getting-started.en.md)
- [日本語](./docs/guidance/getting-started.ja.md)
- [Troubleshooting](./docs/guidance/troubleshooting.md)

> [!NOTE]
> Guidance documents are currently available in English and Japanese.

### Develop (for contributors/developers/AI)

- Project Structure: [docs/develop/project-structure.md](./docs/develop/project-structure.md)
- Testing Policy: [docs/develop/testing-policy.md](./docs/develop/testing-policy.md)

### Versioning

This repository uses Go module semantic import versioning.
v3.x.x releases use `github.com/htnabe/HikaeMe/v3`; v2.x.x releases use `github.com/htnabe/HikaeMe/v2`.

v3 replaces Bootstrap with Tailwind CSS and requires the Tailwind CLI at build time.
Before upgrading an existing site, follow the v3 migration guide ([English](./docs/guidance/getting-started.en.md#upgrade-from-v2-to-v3) / [日本語](./docs/guidance/getting-started.ja.md#v2-から-v3-への移行)).

All HikaeMe v1.x.x releases are deprecated due to security and other concerns.

## Demo

- [My personal blog](https://t-pot.me/)

## LICENSE

This theme is released under the [MIT](https://opensource.org/license/MIT) License.