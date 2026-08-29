# Profile Matrix

Use these profiles to avoid installing every capability for every maker.

| Profile | Install | Use for |
| --- | --- | --- |
| `maker-canvas` | `canvas-apps`, `power-automate`, `power-platform-agent-kit` | Canvas Apps, SharePoint-backed apps, simple flows, maker workflows |
| `pro-dev` | `code-apps-preview`, `model-apps`, `power-pages`, `power-automate`, `power-platform-agent-kit` | React code apps, model-driven apps, generative pages, portals, flows |
| `admin-alm` | `power-pages`, `power-automate`, `power-platform-agent-kit` | ALM, export/import, pipelines, deployment diagnostics |
| `mcp-builder` | `mcp-apps`, `power-platform-agent-kit` | MCP widgets, tool visualizations, internal agent UI prototypes |

## Defaults

- Start new work in a development or sandbox environment.
- Confirm the target environment before live writes.
- Prefer MCP-backed tools when a plugin exposes them.
- Keep production deployment, destructive cleanup, and tenant-level admin work
  behind an explicit confirmation.

