# Canvas App Playbook

Canvas App authoring depends on a running Power Apps Studio coauthoring session.

## Setup

1. Create or open the Canvas App in Power Apps Studio.
2. Save the app in the intended development or sandbox environment.
3. Enable coauthoring in Studio.
4. Keep the Studio browser tab open.
5. Run `configure-canvas-mcp` and provide the full Studio URL.
6. Verify the connection by listing available controls or data sources.

## Build Flow

1. Start with `canvas-enterprise-app`.
2. Confirm data sources: SharePoint, Dataverse, or connectors.
3. For SharePoint lists, use `sharepoint-to-canvas-app` to map list schema to
   screens, forms, filters, approval states, and history.
4. Route the final request to `canvas-app`.
5. Let the Canvas Apps plugin sync YAML, edit screens, compile, and converge
   diagnostics.

## Guardrails

- Never edit `_EditorState.pa.yaml`.
- Do not guess control properties; use Canvas Authoring MCP descriptions.
- Keep mutation receipts visible after create, edit, approve, reject, or delete.
- Treat nondelegable SharePoint formulas as a design risk and call them out.
- Reconnect MCP if the Studio tab closes or the coauthoring session expires.

