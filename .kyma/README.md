# .kyma: the design check

This folder is installed by [Kyma](https://github.com/christophidesp/kyma) (`npm run host -- install-guard`).
On every pull request, the **Design check** looks at the UI the pull request changes and says, per file:

- **Designed**: the file is covered by frames in the team's Figma file (`figma.json`), and Kyma checked
  those frames against this exact code.
- **Approved pattern**: it only uses patterns the designer approved ([PATTERNS.md](PATTERNS.md), from `patterns.json`): parts such as Table
  with their capabilities (sorting, row menu…), and page layouts.
- **Needs design**: something new, for example `Table: column resizing is not an approved pattern yet`.

Only lines the pull request changed are judged. The result is one comment, edited on every run, and the
commit status **Kyma / Design check**, which branch protection requires.

To get past **Needs design**: change the code, have the designer approve the pattern, or have the designer
(or her stand-in, see `deciders` in `patterns.json`) override with one sentence in a comment:

    /kyma override BatchesTable.tsx: Fixes a production bug; resizing goes to design next week.

The author of a pull request can never override it. Do not edit these files by hand: patterns are approved in
Kyma Studio and installed again. A pull request that changes `patterns.json` or `figma.json` needs the designer.
Protect `.kyma/` and `.github/workflows/` with CODEOWNERS, so changes to the check itself get a review.
