# Contributing

## Run the library

```bash
npm install
npm run gallery         # every component, live in your browser
npm run gallery:build   # checks the types and builds the gallery
```

`src/` is what people copy into their project. `demo/` is the gallery.

## What every component contribution includes

1. **Component source code**, written according to [STYLEGUIDE.md](STYLEGUIDE.md).
2. **Tests.** There is no test setup in this repo yet, and the current components have no tests. Until there is one, list in the pull request what
   you checked by hand: mouse, keyboard, empty values and long text.
3. **Documentation.** A comment at the top of the file that says what the component is for, and an example with every variant in `demo/`.
   Use made-up data: no real names, records or Airtable IDs.
4. **A visual pull request artifact.** See below.

## The visual artifact

GitHub shows it in the pull request's **Artifacts** tab. [AGENTS.md](AGENTS.md) lists what it contains. This is a GitHub preview feature, so to see the
tab, turn on **Pull Request Artifacts** under your profile picture, **Feature preview**.

1. Install GitHub's extension once:

   ```bash
   gh extension install github/gh-pr-artifact
   ```

2. Take screenshots of the component, outside this repo's files. Write a `preview.md` that shows them, such as
   `![Button, hover](./hover.png)`, with example code.
3. Publish it to your pull request, here number 12. Add one `--attach` for each screenshot:

   ```bash
   gh pr-artifact publish 12 --repo RichOptimeister/ui --name component-preview --body-file preview.md --attach ./default.png --attach ./hover.png
   ```

4. After a change, run the same command again. The same name updates the artifact.

Publishing needs write access to this repo. Without it, put the same screenshots and example in the pull request's description.

Every pull request also builds the whole gallery as one HTML file. Find it in the pull request's checks, under **Gallery**.
