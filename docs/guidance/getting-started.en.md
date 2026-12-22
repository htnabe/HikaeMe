# Getting Started (English)

This guide explains how to set up a new Hugo site with the HikaeMe theme.

## Prerequisites

Prepare the following tools:

- [Hugo](https://gohugo.io/installation/) (0.169.0 or newer)
- [Go](https://golang.org/doc/install) (required for Hugo modules)
- [Git](https://git-scm.com/)
- [Node.js and npm](https://nodejs.org/) (Node.js 26 or newer)
- GCC (required for compiling native dependencies)
- Sass (SCSS compiler)

For VS Code users (optional), sample dev container files are available here:

- [devcontainer.json example](./assets/devcontainer.json)
- [postCreateCommand.sh example](./assets/postCreateCommand.sh)

Copy these files into a `.devcontainer/` directory (for example `.devcontainer/devcontainer.json` and `.devcontainer/postCreateCommand.sh`) so VS Code can detect and use them.
Verify your environment:

```bash
hugo version
go version
git --version
node --version
npm --version
gcc --version
```

## Versioning

HikaeMe follows Go module semantic import versioning.
Use `github.com/htnabe/HikaeMe/v3` for v3.x.x releases. The `/v2` path remains for v2.x.x.

The HikaeMe repository's root `go.mod` declares:

```go
module github.com/htnabe/HikaeMe/v3
```

## Upgrade from v2 to v3

1. In `hugo.yaml` or `config/_default/module.yaml`, replace the `github.com/htnabe/HikaeMe/v2` import with `github.com/htnabe/HikaeMe/v3`. Update any theme replacement or version pin that still references v2.
2. Apply the [module and Tailwind configuration below](#add-hikaeme-as-a-module-dependency). Append `^tailwindcss$` to your site's `security.exec.allow`; keep existing entries. Enable Hugo build stats and merge the stats mount and cache-buster rule into any existing settings so `hugo server` refreshes CSS when you change utility classes.
3. Run the [dependency commands below](#download-theme-dependencies) from your site directory. `hugo mod npm pack` regenerates the npm dependency metadata for the imported theme, and `npm install` installs the Tailwind CLI. Include dev dependencies in your deployment's build stage.
4. Replace Bootstrap classes and JavaScript behaviors in custom templates, shortcodes, and authored HTML. Bootstrap Sass and JavaScript are no longer bundled. Bootstrap Icons and the optional `assets/css/_custom.scss` still work; update any custom SCSS that imports or depends on Bootstrap Sass.
5. Run `hugo mod tidy` to remove unused module requirements, then check `hugo --gc --minify` and `hugo server -D`.

## Setup Steps

### Create a New Hugo Site

```bash
hugo new site my-blog --format yaml
cd my-blog
git init
```

### Initialize Your Site as a Hugo Module

```bash
hugo mod init github.com/yourusername/my-blog
```

This registers your site as a module. The module path does not need to match your final repository name, but it must be unique.

### Add HikaeMe as a Module Dependency

Add the module import to your site configuration. For a single-file setup, edit `hugo.yaml` and add:

```yaml
module:
  imports:
    - path: "github.com/htnabe/HikaeMe/v3"
  mounts:
    - source: assets
      target: assets
    - source: hugo_stats.json
      target: assets/notwatching/hugo_stats.json
      disableWatch: true
build:
  buildStats:
    enable: true
  cacheBusters:
    - source: 'assets/notwatching/hugo_stats\.json'
      target: css
security:
  exec:
    allow:
      - "^(dart-)?sass$"
      - "^go$"
      - "^git$"
      - "^node$"
      - "^postcss$"
      - "^tailwindcss$"
```

For split configuration, place the contents under each top-level key in `config/_default/module.yaml`, `build.yaml`, and `security.yaml`, respectively. Merge these settings with existing mounts, cache-buster rules, and executable allowlist entries. Tailwind uses `hugo_stats.json` to generate utilities from rendered HTML. The mount with `disableWatch: true` and the cache-buster rule let `hugo server` regenerate CSS without watching the stats file itself; they are not browser or CDN cache settings.

### Download Theme Dependencies

```bash
hugo mod get github.com/htnabe/HikaeMe/v3@v3.0.0
hugo mod npm pack
npm install
```

### Configuration Layout

You can use either of these layouts:

- Single-file config for small sites: `hugo.yaml`
- Split config for larger sites: `config/_default/`

This repository uses `config/_default/` to keep large settings manageable. A typical split layout looks like this:

```text
config/_default/
  hugo.yaml
  module.yaml
  params.yaml
  menus.yaml
  outputs.yaml
  outputFormats.yaml
  permalinks.yaml
```

### Start the Development Server

```bash
hugo server -D
```

Open `http://localhost:1313` in your browser.

## Basic Site Settings (`hugo.yaml`)

Add these settings alongside the module and Tailwind configuration above.

```yaml
title: "My Blog"
baseURL: "https://example.com/"
locale: "ja-JP"

params:
  author: "Your Name"
  description: "My personal blog"
```

This guide uses a single `hugo.yaml` for brevity. If you prefer to split your configuration into multiple files, see [exampleSite/config/\_default/](../../exampleSite/config/_default/) for a working example.

## Skill Set Chart

Use the `skill-set-chart` shortcode to show skills as progress bars. Configure the data under `params.author.skills`, then place the shortcode in a content page such as your author page.

```yaml
params:
  author:
    skills:
      maxYears: 8
      groups:
        - name: "Programming Languages"
          items:
            - name: "TypeScript"
              years: 5
              purpose: "work and hobby"
            - name: "Python"
              years: 6.3
              purpose: "hobby"
        - name: "Libraries / Frameworks"
          items:
            - name: "Bootstrap"
              years: 4.5
              purpose: "work and hobby"
```

```markdown
## Skill Set

{{< skill-set-chart >}}
```

`maxYears` controls the full width of the chart. Each skill's `years` value may be an integer or decimal value, and `purpose` is shown in the tooltip.

## Multilingual Setup

HikaeMe supports Hugo multilingual sites.

- Recommended setup: single host with the default language at the root
- Existing default-language URLs can remain canonical
- Secondary languages can live under prefixes such as `/en/`
- UI strings can be managed in `i18n/ja.yaml`, `i18n/en.yaml`, and other language files

Example:

```yaml
defaultContentLanguage: "ja"
defaultContentLanguageInSubdir: false

languages:
  ja:
    locale: "ja-JP"
    label: "Japanese"
    weight: 1
  en:
    locale: "en-US"
    label: "English"
    weight: 2
```

Hugo will fall back to global configuration values for keys not defined inside a language block, which makes it practical to localize only the settings that differ.

## Algolia Search with Multilingual Sites

### Output path behavior

Algolia JSON is generated at the **home** kind. Its output path depends on `defaultContentLanguageInSubdir`:

| `defaultContentLanguageInSubdir` | Default language              | Other languages    |
| -------------------------------- | ----------------------------- | ------------------ |
| `false` (default)                | `/algolia.json`               | `/en/algolia.json` |
| `true`                           | `/<defaultLang>/algolia.json` | `/en/algolia.json` |

With `false`, the root `/algolia.json` is the default-language index. This is expected Hugo behavior, not a bug. In this documentation's sample config, `defaultContentLanguage: "ja"`, so with `true` the default-language output path becomes `/ja/algolia.json`.

### Required config

**`config/_default/outputFormats.yaml`**

```yaml
Algolia:
  baseName: "algolia"
  isPlainText: true
  mediaType: "application/json"
  notAlternative: true
```

**`config/_default/outputs.yaml`**

```yaml
home:
  - "HTML"
  - "Algolia"
section:
  - "HTML"
```

Generate only at `home`, not `section`, to avoid duplicate records.

**`config/_default/params.yaml`**

```yaml
enableAlgolia: true

algolia:
  appId: "YOUR_APP_ID"
  searchOnlyApiKey: "YOUR_SEARCH_ONLY_API_KEY"
  indexName: "YOUR_INDEX_NAME"
  vars:
    - "title"
    - "summary"
    - "date"
    - "permalink"
  params:
    - "tags"
    - "categories"
```

### Per-language index names

To use separate Algolia indexes per language, override `indexName` in the language block:

```yaml
languages:
  ja:
    params:
      algolia:
        indexName: YOUR_JA_INDEX
  en:
    params:
      algolia:
        indexName: YOUR_EN_INDEX
```

### Content organization by language

When using many languages, organizing content by language directory is easier to
maintain than filename suffixes.

Add `contentDir` for each language in `languages` config:

```yaml
languages:
  ja:
    contentDir: content/ja
  en:
    contentDir: content/en
```

```text
content/
  ja/
    posts/
      tech/
        article1.md
    about.md
  en/
    posts/
      tech/
        article1.md
    about.md
```

### Verifying the output

```bash
cd exampleSite && hugo --gc --minify

# record counts (both should be non-zero)
jq 'length' public/algolia.json
jq 'length' public/en/algolia.json

# confirm no cross-language contamination
jq '[.[].permalink | contains("/en/")] | any' public/algolia.json   # expect false
jq '[.[].permalink | contains("/en/")] | all'  public/en/algolia.json  # expect true

```

## Additional Guidance

- [Image Accessibility Guide](./image-accessibility.en.md)
- [Cloudinary Images Guide](./cloudinary-images.en.md)