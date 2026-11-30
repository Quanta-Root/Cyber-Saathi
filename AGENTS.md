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

## CyberSaathi
- Scam analysis: server fn `src/lib/analyse.functions.ts` uses AI Gateway (openai/gpt-6-astra, JSON schema); on any failure falls back to `src/lib/scam-rules.ts`. Why: always return a result, labelled with its source.
- Voice in/out uses browser Web Speech APIs only on user tap. Why: no continuous recording, zero cost.
- Theme: the light/dark choice is stored in localStorage under `cybersaathi-theme` and applied as a `.dark` class on `<html>` by an inline head script in `src/routes/__root.tsx`. Why: no wrong-theme flash on load and the toggle stays hydration-safe; new colours must be semantic tokens in `src/styles.css` so both themes work.
