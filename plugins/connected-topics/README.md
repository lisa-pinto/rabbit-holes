# Connected topics

A Quartz 5 component that lists every page sharing at least one tag with the current page, most shared tags first. Based on the official Backlinks plugin.

## Install (local)

From your Quartz folder:

```bash
npx quartz plugin add ./plugins/connected-topics
```

## Options

```yaml
- source: ./plugins/connected-topics
  enabled: true
  options:
    title: Connected topics
    ignoreTags: [rabbit-hole]   # tags that never count as a connection
    hideWhenEmpty: true
    limit: 0                    # 0 = no limit
  layout:
    position: right             # or afterBody to show it under the note
    priority: 30
```

After editing `src/`, run `npm run build` in this folder and commit `dist/`.
