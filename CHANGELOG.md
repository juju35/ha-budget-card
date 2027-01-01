# Changelog

## 1.2.0 - 2027-01-01

### Features
- **`animations: false`**: stops everything that moves in one card, its animations and its transitions, and keeps its states and its buttons. In YAML and in the visual editor, for the full card and the mini card. Nothing changes without it, and the reduced motion setting of the system still stops them everywhere.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.1.2 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.

## 1.1.1 - 2026-12-24

### Fixes

- French and Spanish: what an envelope goes over is told in plain words

### Performance

- The entities of the home are no longer all looked through at each change of a state

## 1.1.0 - 2026-12-24

### Features

- The header is drawn anew: the piggy bank, a box of envelopes filled with notes, the jar of savings and the spice shelf, by day and by night
- The calendar of the header crosses out the days gone, the receipt and the calculator give what is left to spend, hidden along with the other amounts

## 1.0.0 - 2026-12-24

### Features

- First version: `custom:budget-card` and `custom:budget-mini-card`, for Actual Budget, Firefly III or any sensor
- What is left to spend this month and per day, and the spending beside a steady pace
- An envelope per category that empties as you spend, those overspent first
- Account balances
- Amounts hidden until they are asked for with the eye
- Illustrated kitchen table header that follows the month, by day and by night
- 22 languages
