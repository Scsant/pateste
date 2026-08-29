# Power Platform Agent Workflows

Use the smallest plugin that owns the job.

| Need | Use |
| --- | --- |
| Canvas App screen/form authoring | `canvas-apps` plus `power-platform-agent-kit` |
| SharePoint-backed Canvas App planning | `sharepoint-to-canvas-app` then `canvas-app` |
| Power Automate cloud flows | `power-automate` and FlowAgent MCP |
| Power Pages sites, deployment, ALM, scan | `power-pages` |
| Code Apps with React and connectors | `code-apps-preview` |
| Model-driven apps or generative pages | `model-apps` |
| MCP tool widgets | `mcp-apps` |
| CLI operations and environment checks | `pac-workflow` and `power-platform-prereq-check` |

## Operating Pattern

1. Start with `power-platform-session-start`.
2. Check prerequisites before live operations.
3. Confirm development or sandbox environment.
4. Use the owning plugin's MCP server or skill.
5. Verify with compile, validation, test, or readback before reporting success.

