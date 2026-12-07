<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## AI Guard architecture
- All app state (role session, agents, logs, judge progress) lives in `src/lib/guard-store.tsx` (React context, demo only, no backend); pure rules live in `src/lib/guard-logic.ts` with tests in `src/test/guard-logic.test.ts`.
- Signed-in pages wrap their content in `<AppShell>`; it redirects to `/` when no role is signed in.
- Role accent comes from `data-role` setting `--role`; use `primary`/`role` tokens, never per-role hard-coded colors.
- Clickable actions use `SafeButton` (or `useOnce`) so a double click runs once.
- Log decisions append a new chained entry instead of editing old ones, so integrity verification stays valid.
