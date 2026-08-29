# Security and Governance

This repository is safe to share only when it contains no real organizational
identifiers or secrets.

## Never Commit

- tenant ids
- subscription ids
- real Dataverse environment URLs
- user principal names
- access tokens, cookies, connection strings, or API keys
- exported command transcripts that include real identities
- internal-only document links or private repository paths

## Defaults

- Development and sandbox environments first.
- Production writes require explicit confirmation.
- MCP tools are preferred when available because they own authentication,
  session state, and structured errors.
- Raw CLI output should be summarized, not pasted, when it can include
  environment, tenant, organization, or user identifiers.

## Review Checklist

- Run metadata validation after manifest changes.
- Run scoped plugin tests for changed plugins.
- Inspect new docs for real identifiers.
- Keep Microsoft attribution, license, and upstream references intact.

