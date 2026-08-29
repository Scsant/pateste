# Power Platform Agent Kit

Enterprise overlay for the Power Platform Skills marketplace.

This plugin adds a thin, team-oriented layer on top of the existing Power
Platform plugins:

- prerequisite checks for `pac`, `az`, Node.js, .NET, and MCP launchers
- safe session startup for development and sandbox work
- PAC command guardrails
- Canvas App enterprise workflow routing
- SharePoint-to-Canvas App planning workflow

It intentionally does not duplicate the Canvas Authoring MCP server, FlowAgent
MCP server, Code Apps workflow, Model Apps builder, or Power Pages skills. Those
remain in their own plugins.

## Recommended Profiles

- `maker-canvas`: `canvas-apps`, `power-automate`, `power-platform-agent-kit`
- `pro-dev`: `code-apps-preview`, `model-apps`, `power-pages`, `power-automate`, `power-platform-agent-kit`
- `admin-alm`: `power-pages`, `power-automate`, `power-platform-agent-kit`
- `mcp-builder`: `mcp-apps`, `power-platform-agent-kit`

