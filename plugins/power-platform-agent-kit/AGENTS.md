# AGENTS.md - Power Platform Agent Kit

This plugin is an enterprise overlay for the Power Platform Skills marketplace.
It does not replace the first-party plugins. It routes users toward the right
Power Platform plugin, checks local prerequisites, and adds conservative
guardrails for team use.

## Routing

- Use `power-platform-session-start` at the beginning of a team workflow.
- Use `power-platform-prereq-check` before live authoring, deployment, or MCP setup.
- Use `pac-workflow` when the user asks for PAC commands, solution movement,
  environment selection, or command-line Power Platform operations.
- Use `canvas-enterprise-app` for enterprise Canvas App work that should delegate
  to the existing `canvas-apps` plugin and Canvas Authoring MCP flow.
- Use `sharepoint-to-canvas-app` when the user has SharePoint lists or wants a
  Canvas App backed by SharePoint.

## Boundaries

- Do not write real tenant ids, environment URLs, subscription ids, user
  principal names, or production host names into committed files.
- Prefer development or sandbox environments. Production actions need explicit
  user confirmation that names the action and target.
- Reuse the existing Power Platform plugins instead of duplicating their tool
  logic. This plugin should stay thin, readable, and easy to audit.
- When MCP tools are available, prefer them over shell fallbacks because the MCP
  servers own session state, authentication, and structured errors.

