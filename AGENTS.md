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
- Never implement matching logic in the portal — it only displays results from the active external provider; render score/dimension fields only when that provider's `capabilities` flags allow it (via `getTopMatches`), so swapping providers changes the UI without invented numbers.
- Match emails must only be sent after an explicit organizer confirmation dialog; no automatic sends.
- Shared portal UI lives in `src/components/portal/`; the app shell (sidebar/top bar) wraps `<Outlet />` in `src/routes/__root.tsx`.
- "Now" lives only in `src/lib/clock.ts` (real Sofia time; `setNowOverride`/explicit `now` args in tests). Event status comes from `deriveEventStatus(e, today)`; never call `new Date()` elsewhere or hard-code per-event status labels, so all screens flip at the same moment and tests stay deterministic.
- Unknown event fields are `null`; upcoming/active events render the shared `PENDING` text, completed/archived events render "—" or omit the field. Never invent venue, time, ages or capacity.
- Communication and readiness counters come from one shared object in mock-data (`comms`/`eventStats`); every page reads those instead of local numbers so figures always agree.
- All prototype organizer actions (matching run, match approvals, participant decisions, match-send result, action activity) live in one store in `src/lib/prototype-state.ts`, persisted to localStorage and loaded only after hydration; pages read derived numbers via `usePortalStats()`/`useActionItems()`, never local copies, so every screen agrees. Match emails go only to approved participants.
- Date-dependent figures (reminder/follow-up phase, comms counters, current workflow, automations, activity) come from `getTimeline(now)`, read in components via `useTimeline()`; never as module-level constants (Workers freeze the clock at global scope), so Dashboard, Automations and the timeline can never disagree.
- Global search (`src/lib/search.ts` + `GlobalSearch`) is one implementation reused on desktop and in the phone dialog.
- The event timeline and matching UI follow each event's `matchingEnabled` flag: matching formats show Matching + Match emails, others show the Event step instead. `eventType` mirrors that flag and `questionnaireRequired` is `null` when unrecorded; show them via `eventTypeLabel`/`questionnaireLabel()` so past unknowns render "—".
- Participant registration, confirmed attendance, valid questionnaire and matching readiness are separate statuses with separate counters; never merge them into one "valid" label.
- Responsive rule: no page-level horizontal scroll; wide content (nav strip, tables) scrolls inside its own container, and phone layouts switch to vertical/card variants (timeline, participants) instead of shrinking desktop rows.
- Phones (≤430px, Tailwind `max-[431px]` since v4 max-* is exclusive) use a hamburger drawer for navigation and a full-screen participant sheet; tablets keep the scrolling nav strip and side drawer.
