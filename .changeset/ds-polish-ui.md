---
'@tamilarasan/aras-ui': minor
---

Visual polish, no layout changes:
- Card: soft shadow by default (`elevated` now uses the dropdown shadow). CardTitle and FormHeader use `text-h4`.
- Avatar: initials use one of five soft tints, picked from the name, instead of one dark fill.
- Switch: the off state is a light track with an outline and a smaller grey thumb, so it no longer looks on.
- Input: date and time fields are muted while empty and have a quieter picker icon; disabled fields are lighter.
- Stepper: round step markers and solid connector lines; completed steps use the brand colour.
- Table: the frame has the card shadow.
- CheckboxField: fix `meta` running into the label ("React fundamentals5 people"); it now sits in secondary text.
- `cn`: knows `text-h4`, so it is not dropped next to a colour class.
