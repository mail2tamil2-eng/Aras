# ARAS decision log

One row per important decision. Newest first. This becomes the "Approach" section of the case study.

| Date | Decision | Why | Alternatives considered |
|---|---|---|---|
| 2026-12-15 | Rebuild product modules inside `apps/lms`, one module at a time, starting with Training Requests | Modules were made in different tools with different layouts and colours; rebuilding on ARAS makes them one product. Keeping them in the monorepo means token and component fixes show up at once | Patch each Figma Make export in place (keeps MUI, Radix and 100+ raw colours per module) |
| 2026-12-15 | `AppShell` pattern with `color.shell.*` tokens, plain light sidebar in SaaS style | Every module needs the same sidebar and top bar. A light sidebar keeps attention on the content; the brand shows in the logo mark, the current page and the buttons | Solid navy sidebar (tried first; too heavy, competed with the content), a sidebar component in each product (the cause of the drift) |
| 2026-12-15 | LMS brand: navy `#134780` brand accent, blue `#155dfc` actions; font stays Inter | Matches the AXle Korp dashboard designs; all pairs pass WCAG 2.2 AA | Indigo (old ARAS default), Nunito Sans (used in some modules, too soft for dense admin screens) |
| 2026-12-15 | Surveys: results charts are computed from stored answers, not drawn by hand | The old results page showed fixed charts (145 responses) that did not match its own response list. Computing them keeps the numbers honest in a portfolio demo | Copy the old hard-coded charts |
| 2026-12-15 | AppShell: sidebar collapses to an icon rail; account menu moves to the top bar (right) | Matches the AXle Korp authoring screens; more room for wide tables and builders; the account is where SaaS users look for it | Account card at the bottom of the sidebar (hidden when collapsed), no collapse |
| 2026-11-26 | Build the Ofofo component set (except its AI-product components) with ARAS tokens, not Ofofo's look | Same behaviour and coverage, but every brand, theme and density keeps working; stays inside the 35 + 25 budget (35 ui components, 21 pattern exports) | Copy Ofofo's colours and fonts as a new brand (possible later as an `ofofo` brand file) |
| 2026-11-26 | Own 32-icon line set inside `aras-ui` | No extra dependency for products; consistent stroke and sizing; decorative by default | Phosphor or Lucide as a dependency (bigger install, two icon styles) |
| 2026-11-26 | Motion keyframes live in `tailwind.css` and use motion tokens | One place for enter/exit animations; reduced motion turns them off through the tokens | A JS spring library per component (more code, harder to keep consistent) |
| 2026-11-26 | Select uses the native `<select>` | Best keyboard, screen reader and mobile support for free | Custom Radix listbox (add later as Combobox if search is needed) |
| 2026-11-26 | Separate brand files that override only semantic tokens | One component set serves every product; a new brand is one file | Separate component library per product (too much upkeep) |
| 2026-11-26 | Contrast check runs before every token build and fails it | WCAG 2.2 AA can't be skipped by accident when adding a brand | Manual contrast checks (easy to forget) |
| 2026-11-26 | Tailwind default palette disabled | Forces tokens; stops AI tools using `bg-blue-600` | Lint warnings only (people ignore warnings) |
| 2026-11-26 | Storybook on Vercel as the docs site | Live components, a preview link per pull request for the BA team | Custom docs site (more work for one person) |
| 2026-11-26 | Name: ARAS (from Tamil**arasan**) | Short, personal, easy to say | Kolam, Thoon, Nool, Loom |
| 2026-11-26 | Start with 35 primitives + 25 patterns max for v1.0 | One designer can keep this healthy | Match Ofofo's 266 components |
