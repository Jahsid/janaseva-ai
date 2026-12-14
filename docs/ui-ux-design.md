# Phase 4 UI/UX design

Phase 5 adds a human-triggered stage panel with Malayalam labels, loading/error/retry states, structured recommendations, editable draft and stale-version warning. It never auto-submits a workflow form.

Janaseva AI uses a Malayalam-first, low-distraction government-workflow interface. The visual system uses the existing teal palette, white surfaces, readable borders and a Malayalam-compatible font stack (`Noto Sans Malayalam`, `Nirmala UI`, `Kartika`, system fallback). Urgency is communicated with text, numeric scores and badges; color is not the only signal.

## Responsive experience

- Desktop authenticated pages use a persistent 18rem navigation sidebar and a compact top bar.
- Mobile pages use a touch-sized menu button and navigation overlay, full-width content and complaint cards instead of a wide table.
- Dashboard and complaint list are bounded to the existing 500-record retrieval policy and disclose that scope.
- Complaint creation, inspection and decision controls retain large touch targets and visible focus rings.

## Localization

Malayalam remains the server-rendered default. The authenticated shell provides a functional Malayalam/English navigation and role-label switch persisted in browser storage; broader workflow content remains Malayalam-first. Database enums and complaint text are not translated. The translation dictionaries are type-checked for matching keys.

## Accessibility and states

Forms use labels, required controls, `role=alert` validation feedback and keyboard-visible focus. Tables have captions, mobile cards avoid horizontal scrolling, status badges include text, and reduced-motion preferences are respected. Shared loading, empty and error states are available for authenticated routes. Error states intentionally avoid exposing database details.

## Phase 5 AI panel contract

The complaint workspace reserves the priority/workspace area for a future stage-specific AI panel. The contract should expose a human-triggered action, loading state, structured editable suggestion, evidence/fact distinction, retry and error state. Phase 4 makes no Gemini request and displays no fabricated AI output.

## Limitations

No formal WCAG audit, authenticated browser test, screenshot capture or live Supabase responsive test was possible because the required external credentials are not configured. The English switch currently focuses on shell/navigation labels; complete content translation remains a Phase 4 follow-up before submission.
