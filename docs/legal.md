# Legal documents

Use `hugo new content --kind legal legal/imprint/_index.md` for a simple legal section. The generated section is a draft.

Use `hugo new content --kind versioned-legal legal/terms` for a versioned section, its archive, and a draft. Add a dated, published regular page to the section before publishing the section. The generated sections use `type: versioned-legal` with `layout: document` and `layout: archive`. The document page displays the newest non-draft version by date. Set `currentVersion` in the section front matter to a version's page path to select a different version. The archive lists the non-draft versions.

Keep published versions unchanged and create a new dated page for each published revision. Update the draft separately.
