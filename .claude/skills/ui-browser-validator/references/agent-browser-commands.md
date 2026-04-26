# agent-browser Commands Reference

Quick reference for ui-browser-validator workflow. See [agent-browser.dev](https://agent-browser.dev/).

## Core Commands

| Command | Purpose |
|---------|---------|
| `agent-browser open <url>` | Navigate to URL (aliases: goto, navigate) |
| `agent-browser set viewport <w> <h>` | Set viewport size |
| `agent-browser wait <ms>` | Wait for time (e.g. `agent-browser wait 500`) |
| `agent-browser snapshot -i` | Get accessibility tree with refs (interactive elements only). Use for element presence and structure. |
| `agent-browser eval <js>` | Run JavaScript in page. Use to find section container and return CSS selector for per-element screenshot. |
| `agent-browser console` | View console messages |
| `agent-browser errors` | View page errors |
| `agent-browser screenshot [path] --full` | Full page screenshot |
| `agent-browser screenshot <selector> <path>` | Per-element screenshot — captures only the element matching the CSS selector |
| `agent-browser close` | Close browser |

**Note**: Use `set viewport` (subcommand of `set`), not `setviewport`. Run `agent-browser --help` to verify.

## Snapshot Options

| Option | Description |
|--------|-------------|
| `-i, --interactive` | Only interactive elements |
| `-C, --cursor` | Include cursor-interactive (cursor:pointer, onclick) |
| `-c, --compact` | Remove empty structural elements |
| `-d, --depth <n>` | Limit tree depth |
| `-s, --selector <sel>` | Scope to CSS selector |

## Local Dev Server

Open localhost URLs directly:

```
agent-browser open http://localhost:PORT/
agent-browser open http://localhost:PORT/route
```

## Global Options

| Option | Description |
|--------|-------------|
| `--session <name>` | Isolated browser session |
| `--headed` | Show browser window (not headless) |
| `--json` | JSON output for scripts |
