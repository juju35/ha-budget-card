# ha-budget-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-budget-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-budget-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-budget-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-budget-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-budget-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-budget-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-budget-card)](https://github.com/juju35/ha-budget-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-budget-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-budget-card/main/images/icon.svg" alt="Budget Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-budget-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <a href="https://actualbudget.org"><img src="https://raw.githubusercontent.com/juju35/ha-budget-card/main/images/actualbudget.png" alt="Actual Budget" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.firefly-iii.org"><img src="https://raw.githubusercontent.com/juju35/ha-budget-card/main/images/firefly.png" alt="Firefly III" height="48"></a>
</p>

The month's **budget** at a glance in Home Assistant: what is **left to spend**, how much that makes **a day**, an **envelope** per category that empties as you spend, and your accounts. For a tablet in the kitchen, the **amounts are hidden** until you tap the eye.

It works on top of [Actual Budget](https://github.com/jlvcm/ha-actualbudget), [Firefly III](https://www.home-assistant.io/integrations/firefly_iii/) or any sensor that says what was spent.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-budget-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Budget Card](#budget-card) | `custom:budget-card` | The month, the envelopes and the accounts |
| [Budget Mini Card](#budget-mini-card) | `custom:budget-mini-card` | What is left on one line, with a zoom to the full card |

| Budget Card | Budget Mini Card |
|---|---|
| <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/juju35/ha-budget-card/main/screenshots/card-dark.png"><img src="https://raw.githubusercontent.com/juju35/ha-budget-card/main/screenshots/card.png" alt="Budget card" width="400"></picture> | <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/juju35/ha-budget-card/main/screenshots/mini-card-dark.png"><img src="https://raw.githubusercontent.com/juju35/ha-budget-card/main/screenshots/mini-card.png" alt="Budget mini card" width="380"></picture> |

## Features

- Visual editor for both cards; options left at their default are kept out of the YAML
- Light and dark themes, `prefers-reduced-motion` honoured (everything stays still)
- French, English, German, Spanish, Serbian (Cyrillic and Latin), Italian, Dutch, European Portuguese, Polish, Romanian, Danish, Swedish, Bulgarian, Russian, Ukrainian, Hungarian, Slovak, Czech, Slovenian, Latvian and Greek
- No external dependency: the header, the envelopes and the icons are drawn in SVG

### Budget Card

- **Left to spend** this month, and how much a day until its end
- **The pace**: what was spent day after day, beside a steady pace (dotted); the card says « Spending fast » when you run ahead of it
- **An envelope per category**: the note in it goes down with what is left, amber from 85 % spent, empty and red once overspent; those overspent come first
- **Accounts** with their balance, at the bottom
- **Amounts hidden** at first, replaced by dots everywhere in the page; the eye shows them until the card leaves the screen. The percentages stay
- Pictures chosen from the names of the categories, in the languages of the card, or yours with `icons`
- The header follows the month: a coin falls into the piggy bank when all is well, the piggy bank worries when an envelope is overspent; the receipt and the calculator give what is left, hidden with the other amounts

### Budget Mini Card

- The same header, and what is left on one line
- A detail button that unfolds the full card; a click anywhere outside folds it back

## Supported integrations

| Integration | What the cards show |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-budget-card/main/images/actualbudget.png" alt="" width="16"> [Actual Budget](https://github.com/jlvcm/ha-actualbudget) | Its categories with their budget, what was carried over included, and its open accounts |
| <img src="https://raw.githubusercontent.com/juju35/ha-budget-card/main/images/firefly.png" alt="" width="16"> [Firefly III](https://www.home-assistant.io/integrations/firefly_iii/) | What was spent in each budget, and its asset accounts. The integration does not give the limits: set them in `limits` |
| Any sensor | What was spent this month, listed in `envelopes` |

## Prerequisites

- Home Assistant 2026.11 or later
- One of the integrations above, or a sensor per category that starts again from zero each month
- The recorder, for the pace of the month

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-budget-card&category=plugin)

Then click **Install**, and reload your browser when the Marketplace asks you to.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-budget-card` — Category: **Dashboard** (Lovelace)
3. Open **Budget Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers the dashboard resource for you (`/local/community/ha-budget-card/budget-card.js`); the single file provides both cards.

### Manual

1. Download `budget-card.js` and the `budget-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-budget-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → ⋮ → Resources** → Add resource:
   - URL: `/local/budget-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

### Visual editor

Edit a dashboard, click **Add card** and search for **Budget Card** or **Budget Mini Card**. The mini card's editor also has the full card's options, used by its unfolded view. `limits`, `envelopes`, `icons` and `exclude` are set in YAML only.

### Minimal

```yaml
type: custom:budget-card
```

```yaml
type: custom:budget-mini-card
```

### Firefly III

The limit of each budget, a number or an entity:

```yaml
type: custom:budget-card
limits:
  Groceries: 620
  Car: input_number.car_budget
```

### Any sensor

```yaml
type: custom:budget-card
envelopes:
  - name: Groceries
    spent: sensor.groceries_this_month
    limit: 620
    icon: mdi:cart-outline
```

### Full options

```yaml
type: custom:budget-card
title: Budget
show_title: true
show_subtitle: true
hide_amounts: true
decimals: false
show_pace: true
show_accounts: true
max: 6
icons:
  Leisure: mdi:drama-masks
exclude:
  - Income
illustration: true
illustration_theme: auto
language: en
```

### Options reference

| Option | Card | Default | Description |
|---|---|---|---|
| `title` | both | `Budget` | Card title |
| `show_title` | both | `true` | Show the title in the header; the status pill stays |
| `show_subtitle` | both | `true` | Show the line under the title (month, days left) |
| `hide_amounts` | both | `true` | Hide the amounts at first; `false` shows them |
| `decimals` | both | `false` | Show the cents |
| `show_pace` | both | `true` | The curve of the month |
| `show_accounts` | both | `true` | The accounts |
| `max` | both | `6` | Envelopes shown before the folded ones; those overspent always show |
| `limits` | both | — | **YAML only.** The month's limit of an envelope, by name or entity: a number or an entity. Replaces the integration's |
| `envelopes` | both | — | **YAML only.** Your own envelopes, instead of those found: `spent` (a sensor), `limit` (a number or an entity), `name`, `icon` |
| `icons` | both | — | **YAML only.** An icon of your own for an envelope, by name or entity |
| `exclude` | both | — | **YAML only.** Envelopes and accounts left out: a list of names or entities |
| `illustration` | both | `true` | The illustrated header; `false` for a classic header with a round icon |
| `animations` | both | `true` | The animations and the transitions: `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |
| `illustration_theme` | both | `auto` | `auto` (night with a dark theme, day with a light theme), `day` or `night` |
| `zoom` | mini | `true` | Detail button at the top right: unfolds the full card and back (`false` removes it) |
| `language` | both | Auto | Force language: `en`, `fr`, `de`, `es`, `sr`, `sr-Latn`, `it`, `nl`, `pt`, `pl`, `ro`, `da`, `sv`, `bg`, `ru`, `uk`, `hu`, `sk`, `cs`, `sl`, `lv` or `el` |

## Screenshots

### Animations

A 6-second loop. With `prefers-reduced-motion`, everything stays still.

Within the budget:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-budget-card/main/screenshots/banner.gif" alt="header animation, within the budget" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-budget-card/main/screenshots/banner-dark.gif" alt="header animation, within the budget, dark theme" width="400"> |

An envelope overspent:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-budget-card/main/screenshots/banner-over.gif" alt="header animation, an envelope overspent" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-budget-card/main/screenshots/banner-over-dark.gif" alt="header animation, an envelope overspent, dark theme" width="400"> |

### Budget Card

An envelope overspent, the amounts shown:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-budget-card/main/screenshots/card.png" alt="budget card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-budget-card/main/screenshots/card-dark.png" alt="budget card, dark theme" width="400"> |

As it opens, the amounts hidden:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-budget-card/main/screenshots/card-hidden.png" alt="budget card, amounts hidden" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-budget-card/main/screenshots/card-hidden-dark.png" alt="budget card, amounts hidden, dark theme" width="400"> |

Every envelope within its limit:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-budget-card/main/screenshots/card-ok.png" alt="budget card, on track" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-budget-card/main/screenshots/card-ok-dark.png" alt="budget card, on track, dark theme" width="400"> |

Classic header (`illustration: false`):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-budget-card/main/screenshots/card-classic.png" alt="classic header" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-budget-card/main/screenshots/card-classic-dark.png" alt="classic header, dark theme" width="400"> |

### Budget Mini Card

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-budget-card/main/screenshots/mini-card.png" alt="mini card" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-budget-card/main/screenshots/mini-card-dark.png" alt="mini card, dark theme" width="380"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-budget-card/main/screenshots/mini-card-hidden.png" alt="mini card, amounts hidden" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-budget-card/main/screenshots/mini-card-hidden-dark.png" alt="mini card, amounts hidden, dark theme" width="380"> |

Unfolded with its detail button (top right; click it again or anywhere outside the card to go back):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-budget-card/main/screenshots/mini-card-zoom.png" alt="mini card unfolded" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-budget-card/main/screenshots/mini-card-zoom-dark.png" alt="mini card unfolded, dark theme" width="400"> |

## How it works

### What is left

With Actual Budget, an envelope holds what its category has left, **what was carried over from the months before included**; its limit is that plus what was spent this month. The total is the sum of the envelopes that have a limit, those overspent taken off. What is left a day counts today.

### The pace

The curve comes from the long-term statistics of the sensors, one point a day. With Actual Budget, a category topped up during the month is drawn as if it had its present budget since the 1st.

### Hidden amounts

The dots keep the amounts out of sight, texts for screen readers included. They are **no protection**: the entities stay visible to every user of Home Assistant, and a click on an envelope opens its entity with its value.

### Trademarks

Actual Budget and Firefly III belong to their respective owners; this project is not affiliated with either. The figures of the screenshots are fictional. The card shows your own figures; it gives no financial advice.

## Development

```bash
npm install
npm run build        # bundles src/ into dist/budget-card.js and stamps the version of package.json
npm run check        # builds and checks the bundle (run in CI)
npm test             # unit tests, and the browser layout tests (Chromium through Playwright)
npm run screenshots  # renders the cards with mock data (scripts/screenshots/mock.mjs) into screenshots/, and the animation GIFs (needs ffmpeg)
```

The source is split into ES modules under `src/` (entry `src/index.js`); `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built file to the release, which is where the Marketplace installs it from. The **Screenshots** workflow renders the captures again on every pull request that changes the sources and commits them to its branch.

### Releasing

1. Bump `version` in `package.json` (and `package-lock.json`)
2. Add a `## <version>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-budget-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog section as notes, and attaches `budget-card.js` and its translation files

## Translations

The cards follow the language of Home Assistant. Currently supported:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски (Serbian, Cyrillic) | `sr` |
| Srpski (Serbian, Latin) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-budget-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
