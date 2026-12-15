---
'@tamilarasan/aras-tokens': minor
'@tamilarasan/aras-ui': patch
---

Multi-colour dashboards:
- Chart palette: series 1 to 4 are blue, green, cyan and orange (validated as a set for colour-blind
  separation in light and dark), plus `chart.neutral` for "Not started" or "Other". Series 2 changes from
  orange to green. The LMS brand no longer overrides chart colours.
- New `tint.*` tokens (blue, green, cyan, violet, amber, red) for soft tile backgrounds; text on them stays
  in text colours (checked in the contrast script, now 348 pairs).
- New palette hues: cyan and violet.
- Avatar: the fifth tint is violet instead of the sunken grey, so avatars show on grey rows.
