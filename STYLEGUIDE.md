# Style guide

The goal is that nobody can tell a component from Airtable's own.

## Match Airtable

- **Measure, don't estimate.** Read sizes, colours and behaviour from a live Airtable interface page, and compare both side by side
  with the same data and the same size. If an older value differs from what Airtable shows now, Airtable wins.
- **Say where a value comes from.** Write `MEASURED` with the date in the comment at the top of the file. If Airtable has no original,
  choose something in the same style and mark it `GUESS`. To list all guesses, run `grep -rn GUESS src`.

## Theme values

Every value is in `src/theme.cjs`. Use its class names, and add no colours. These are the ones you need most:

| For | Class names |
| --- | --- |
| Text size | `text-body` (13px, the default), `text-label` (13px medium), `text-caption` (11px), `text-section-title` (17px), `text-record-title` (31px) |
| Text colour | `text-ink`, `text-ink-secondary`, `text-ink-muted`, `text-ink-placeholder` (placeholders only) |
| Background | `bg-canvas`, `bg-surface-subtle`, `bg-hover`, `bg-menu-hover` |
| Main and delete actions | `bg-action-primary`, `bg-danger` |
| Lines | `border-hairline` |
| Outline of a field or button | `shadow-field`, `shadow-field-hover`. Airtable draws these outlines with a shadow, not a border |
| Keyboard focus | `shadow-focus`, and `shadow-focus-danger` for an error |
| Things that pop up | `shadow-popover`, `shadow-popover-lg` |
| Height | `h-button` (28px), `h-field` (32px), `h-menu-row` (34px), `h-row` (38px) |
| Corners | `rounded-control` (6px), `rounded-chip` (3px) |
| Select options | `ChoicePill` from `badge.tsx`, with one of Airtable's 40 colours |

If you need a new text size, shadow or corner, add it to `src/theme.cjs` and to the lists in `src/lib/utils.ts`. Otherwise `cn()` drops
the class.

There is no dark theme, because Airtable has none on interface pages.

## Code

- Look in `src/components/ui/` first. Extend or combine what is there before you add a file.
- One component per file, in lowercase with dashes: `src/components/ui/status-stepper.tsx`. Use named exports, and keep existing export
  names and props working.
- Import library files with a relative path, such as `./button` or `../../lib/utils`. People copy the files, so an alias would break.
- Use Tailwind 3 class names, because that is the version in Airtable's projects. Classes from Tailwind 4, such as `data-open:flex`, do
  nothing there. Write `data-[state=open]:flex`.
- Avoid new npm packages. If you do need one, add it to `dependencies` and to the install line in the README.
- Start the file with `"use client"` if it uses hooks, event handlers or icons. Icons come from `@phosphor-icons/react`.
- Everything works with the keyboard, and icon-only buttons have an `aria-label`.
