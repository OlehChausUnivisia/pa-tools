# pa-tools

An MCP server for debugging Power Automate flows and Dataverse. Which environment and solution to target is selected at runtime through MCP tools, and that selection persists across calls.

## Install

```
npm install
npm run build
```

Point your MCP client at the built entry point, substituting the actual path
to the repository:

```json
{
  "mcpServers": {
    "pa-tools": {
      "command": "node",
      "args": ["/path/to/pa-tools/dist/index.js"]
    }
  }
}
```

For Claude Code specifically:

```
claude mcp add pa-tools -- node /path/to/pa-tools/dist/index.js
```

## Authentication

By default the server tries `az login`'s cached session first (silent, no
Azure CLI install required for this to be skipped — it just tries and moves
on), falling back to an interactive device-code sign-in (prompted on stderr)
if that fails. Because `az login` persists to disk and refreshes itself, this
means signing in once with `az login` is enough for the MCP server to never
prompt again across restarts; the pure device-code path re-prompts on every
process restart since it isn't persisted.

Force a specific mode via `PA_TOOLS_AUTH` in the environment the MCP client
launches the server with: `cli` (require `az login`, fail if absent) or
`device` (skip `az`, always use interactive device-code).

## Workflow

Environment and solution are picked with tools, not config files, and the
selection persists across calls in `~/.pa-tools/state.json`:

1. `pa_environments` — list every Power Platform environment you can reach.
2. `pa_use_environment` — select one, by ID or friendly name.
3. `pa_solutions` — list solutions in the selected environment.
4. `pa_use_solution` — select one, by ID or unique name.
5. `pa_status` — check what's currently selected.

Once an environment (and solution, where needed) is selected:

- `pa_flows` — list flows in the selected solution.
- `pa_flow` — read one flow's definition (`summary` / `tree` / `raw` / a single
  `action`).
- `pa_runs` — list a flow's recent runs (run ID, status, start/end time).
- `pa_run` — a flow run's status and failed actions; optionally includes their inputs/outputs content links.
- `pa_reps` — repetitions of a looped/scoped action within a run.
- `pa_content` — fetch a SAS content-link URL from `pa_run`/`pa_reps` output.
- `pa_trace` — Dataverse plugin trace logs by typename substring.

### Two ID spaces

Dataverse and the Power Automate runtime API each have their own ID for the
same flow, looked up independently — they are *not* guaranteed to match:

- **`workflowid`** — the Dataverse row ID for the flow's definition. Used by
  `pa_flow`.
- **`flowId`** — the Flow-API GUID. Used by `pa_runs`, `pa_run`, and `pa_reps`.

`pa_flows` prints both columns, and `pa_runs`/`pa_run`/`pa_reps` accept either
one — if you pass a `workflowid` where a `flowId` is expected, they retry
against the active solution's flow list automatically before failing.

`pa_flows` resolves and prints both columns for every flow, so you never need
to guess which one to use or go hunting for a portal URL — just read the
column that matches the tool you're calling.

## Development

```
npm run dev         # tsup --watch
npm run typecheck    # tsc --noEmit, no build output
```
