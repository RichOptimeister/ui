# ui
Open-source UI component library and design system developed by Optimeister.

React components for building custom Airtable interfaces that look and work like Airtable itself: from buttons and fields to complete
list, kanban, calendar and record pages. Copy them into your project, and from then on the code is yours to change.

Built with React, Tailwind 3 (the version Airtable's starter projects use) and Radix. Not an official Airtable product.

## What's in it

| Group | Examples |
| --- | --- |
| Whole pages | list, grid, kanban, gallery, calendar, timeline, form, record review |
| Records | full page, side panel, dialog, comments and history |
| Fields | select, linked record, date, people, attachment, rating, formatted text |
| Data | charts, pivot table, number tiles, progress bars, status steps |
| Basics | buttons, inputs, menus, dialogs, tabs, tooltips, messages |

To see them all, clone this repo, run `npm install` and `npm run gallery`, and open the link it shows.

## Use it in your project

You need an Airtable interface extension project. If you don't have one, follow
[Airtable's guide](https://airtable.com/developers/interface-extensions/guides/hello-world-tutorial) first. Then follow these steps,
or give your coding agent the link to this repo and ask it to follow them.

**1. Copy the files.** Copy everything in `src/` into your project's `frontend/` folder and keep the folders as they are:
`components/`, `hooks/`, `lib/` and `theme.cjs`.

Only need a few components? Copy `theme.cjs`, `lib/utils.ts` and the component's file from `components/ui/`. Also copy every file
it imports with a path that starts with `.`, and the files those import. In step 2, install the packages that these files name, plus
`tailwindcss-animate` for the theme.

**2. Install the packages.** In your project's folder:

```bash
npm install @base-ui/react @phosphor-icons/react class-variance-authority clsx cmdk embla-carousel-react input-otp radix-ui react-day-picker react-hook-form react-resizable-panels recharts sonner tailwind-merge@2 tailwindcss-animate vaul
```

Keep the `@2`: newer versions of `tailwind-merge` are for Tailwind 4. The versions we use are in [package.json](package.json).

**3. Add the theme.** In `tailwind.config.js`, add this line right after `module.exports = {`. Leave the rest of the file as it is.

```js
presets: [require("./frontend/theme.cjs")],
```

**4. Use a component.** This `frontend/index.tsx` shows the first table as a list that you can edit:

```tsx
import { expandRecord, initializeBlock, useBase, useRecords } from "@airtable/blocks/interface/ui"
import { ListView } from "./components/ui/list-view"
import { toCellValue, toFieldDef, toRecordData } from "./lib/airtable"
import "./style.css"

function App() {
  const table = useBase().tables[0]
  const records = useRecords(table)
  const fields = table.fields.map(toFieldDef)

  return (
    <ListView
      fields={fields}
      records={records.map((record) => toRecordData(record, table.fields))}
      onOpen={(id) => expandRecord(records.find((record) => record.id === id)!)}
      onCellChange={(id, fieldId, value) => {
        const field = fields.find((f) => f.id === fieldId)!
        table.updateRecordAsync(id, { [fieldId]: toCellValue(field, value) })
      }}
    />
  )
}

initializeBlock({ interface: () => <App /> })
```

## Good to know

- Components with a tooltip, such as `IconButton`, need `<TooltipProvider>` from `components/ui/tooltip` around your app.
- To change a colour or size, edit it in `theme.cjs`.
- Large headings use the system font, because Airtable can't load the font files of Inter Display.
- There is no dark mode.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [style guide](STYLEGUIDE.md). Coding agents start with [AGENTS.md](AGENTS.md).

## Licence

[MIT](LICENSE). The open-source code this library builds on is listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
