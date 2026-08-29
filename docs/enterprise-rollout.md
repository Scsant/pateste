# Enterprise Rollout

Use this repository as a private, audited mirror of the Microsoft Power Platform
Skills marketplace. Keep upstream history and attribution intact, then add
enterprise overlays in a separate branch such as `enterprise-main`.

## Recommended Setup

1. Create a private repository in the organization's GitHub tenant.
2. Mirror or fork `microsoft/power-platform-skills`.
3. Keep `origin` pointed at the internal repository and add the Microsoft source
   as `upstream`.
4. Apply enterprise changes on `enterprise-main`.
5. Install curated plugin profiles rather than every plugin for every user.

## Profiles

| Profile | Plugins |
| --- | --- |
| `maker-canvas` | `canvas-apps`, `power-automate`, `power-platform-agent-kit` |
| `pro-dev` | `code-apps-preview`, `model-apps`, `power-pages`, `power-automate`, `power-platform-agent-kit` |
| `admin-alm` | `power-pages`, `power-automate`, `power-platform-agent-kit` |
| `mcp-builder` | `mcp-apps`, `power-platform-agent-kit` |

## Host Notes

- Codex: use local skills/plugins and MCP configuration in `~/.codex/config.toml`
  or project-scoped `.codex/config.toml` for trusted projects.
- Claude Code: install plugins through the marketplace or run with
  `claude --plugin-dir <plugin-path>` while developing.
- GitHub Copilot and VS Code: install through the agent plugin marketplace.
- Cursor: use `.cursor/rules/*.mdc` for persistent instructions and
  `.cursor/mcp.json` for project-scoped MCP servers.

