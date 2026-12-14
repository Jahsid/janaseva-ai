export function ErrorState({ title = "വിവരങ്ങൾ ലഭ്യമാക്കിയില്ല", description = "വീണ്ടും ശ്രമിക്കുക അല്ലെങ്കിൽ പിന്നീട് പരിശോധിക്കുക." }: { title?: string; description?: string }) {
  return <div className="rounded-xl border border-[#edc4bf] bg-[#fff8f7] px-5 py-8 text-center" role="alert"><p className="font-semibold text-[#9f2d1f]">{title}</p><p className="mt-2 text-sm leading-6 text-[#7b4c47]">{description}</p></div>;
}
