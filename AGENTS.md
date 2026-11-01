<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Project rules
- Organizer Portal is a frontend prototype: all data comes from `src/lib/mock-data.ts`; swap those exports for real queries later instead of scattering fixtures in components.
- Never implement matching logic in the portal — it only displays projections from the external deterministic engine.
- Match emails must only be sent after an explicit organizer confirmation dialog; no automatic sends.
- Shared portal UI lives in `src/components/portal/`; the app shell (sidebar/top bar) wraps `<Outlet />` in `src/routes/__root.tsx`.
- Event status is derived from dates via `deriveEventStatus()` and the `PROTOTYPE_TODAY` constant in mock-data; never hard-code status labels per event, so swapping in the real date makes the portal date-aware.
- Unknown event fields are `null` and render as the shared `PENDING` text; never invent venue, time, ages or capacity.
- The event timeline and matching UI follow each event's `matchingEnabled` flag: matching formats show Matching + Match emails, others show the Event step instead.
- Responsive rule: no page-level horizontal scroll; wide content (nav strip, tables) scrolls inside its own container, and phone layouts switch to vertical/card variants (timeline, participants) instead of shrinking desktop rows.
