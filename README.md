# Calendar

Browse dated note titles and calendar events by month. Optional automation reads a local Docker demo feed on a schedule and when notes are created.

Requires [Backtick API 3](https://github.com/DDDASHXD/Backtick/tree/codex/extension-architecture) and SDK 1. Older hosts cannot load this release.

**Install at your own risk.** Extensions have unrestricted browser and server access. An instance administrator must review the release, install plugin.zip and enable it under Admin settings → Plugin store.

In Settings → Plugins, enable the workspace switch as a workspace owner. Open Calendar under Library. The scheduled demo feed is optional.

## Build

Run `npm install` and `npm run build` to produce `plugin.zip`. See the [SDK guide](https://github.com/DDDASHXD/backtick-plugin-sdk) for lifecycle and recovery details.
