export function LoadingState({ label = "ലോഡ് ചെയ്യുന്നു" }: { label?: string }) {
  return <div aria-live="polite" className="flex min-h-32 items-center justify-center rounded-xl border border-[var(--border)] bg-white text-sm text-[var(--muted)]"><span aria-hidden="true" className="mr-3 h-4 w-4 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--brand)]" />{label}…</div>;
}
