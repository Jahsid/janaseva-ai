export function EmptyState({ title, description }: { title: string; description?: string }) {
  return <div className="rounded-xl border border-dashed border-[var(--border)] bg-[#fbfcfc] px-5 py-10 text-center"><p className="font-semibold text-[var(--foreground)]">{title}</p>{description && <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--muted)]">{description}</p>}</div>;
}
