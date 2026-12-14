"use client";

import { useState } from "react";

type Operation = "SCRUTINY" | "INSPECTION_CHECKLIST" | "INSPECTION_REPORT" | "FINAL_REVIEW";
type Props = { complaintId: string; version: number; operation: Operation; onApplyDraft?: (draft: string) => void };

const labels: Record<Operation, string> = { SCRUTINY: "പ്രാഥമിക പരിശോധന", INSPECTION_CHECKLIST: "സ്ഥലപരിശോധന ചെക്ക്‌ലിസ്റ്റ്", INSPECTION_REPORT: "പരിശോധന റിപ്പോർട്ട്", FINAL_REVIEW: "അന്തിമ പരിശോധന" };
const errorLabels: Record<string, string> = { UNAVAILABLE: "AI സേവനം ലഭ്യമല്ല. മാനുവൽ പ്രവർത്തനം തുടരാം.", TIMEOUT: "AI സേവനത്തിനുള്ള സമയപരിധി കഴിഞ്ഞു. വീണ്ടും ശ്രമിക്കുക.", RATE_LIMITED: "കുറച്ച് സമയം കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കുക.", INVALID_OUTPUT: "AI നിർദ്ദേശം പരിശോധിക്കാനായില്ല. വീണ്ടും ശ്രമിക്കുക.", PROVIDER: "AI സഹായം താൽക്കാലികമായി ലഭ്യമല്ല." };

export function draftFieldForOperation(operation: Operation) {
  return operation === "SCRUTINY" ? "draftScrutinyRemarks" : operation === "FINAL_REVIEW" ? "draftReviewRemarks" : "draftInspectionReport";
}

export function isDraftStale(generatedVersion: number | null, currentVersion: number) {
  return generatedVersion !== null && generatedVersion !== currentVersion;
}

async function copyText(text: string) {
  if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); return; }
  const fallback = document.createElement("textarea"); fallback.value = text; fallback.setAttribute("readonly", ""); fallback.style.position = "fixed"; fallback.style.opacity = "0"; document.body.appendChild(fallback); fallback.select();
  try { if (!document.execCommand("copy")) throw new Error("COPY_FAILED"); } finally { fallback.remove(); }
}

export function AiAssistancePanel({ complaintId, version, operation, onApplyDraft }: Props) {
  const [result, setResult] = useState<Record<string, unknown> | null>(null); const [loading, setLoading] = useState(false); const [error, setError] = useState(""); const [draft, setDraft] = useState(""); const [generatedVersion, setGeneratedVersion] = useState<number | null>(null); const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  async function generate() { setLoading(true); setError(""); setCopyState("idle"); try { const response = await fetch("/api/ai/assistance", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ complaintId, operation }) }); const body = await response.json(); if (!response.ok) throw new Error(body.error || "PROVIDER"); setResult(body.recommendation); setGeneratedVersion(body.complaintVersion); setDraft(String(body.recommendation[draftFieldForOperation(operation)] || "")); } catch (e) { setError(errorLabels[e instanceof Error ? e.message : "PROVIDER"] || errorLabels.PROVIDER); } finally { setLoading(false); } }
  async function handleCopy() { if (!draft.trim() || isDraftStale(generatedVersion, version)) return; try { await copyText(draft); setCopyState("copied"); } catch { setCopyState("failed"); } }
  const stale = isDraftStale(generatedVersion, version); const copyDisabled = stale || !draft.trim();
  return <section className="mt-6 rounded-2xl border border-[#8ccdc3] bg-[#f1fbf9] p-5" aria-labelledby="ai-heading"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 id="ai-heading" className="text-xl font-bold">AI സഹായം</h2><p className="text-sm text-[var(--muted)]">{labels[operation]} · AI നിർദ്ദേശങ്ങൾ പരിശോധിച്ച ശേഷം മാത്രമേ അന്തിമ തീരുമാനം എടുക്കാവൂ.</p></div><button type="button" onClick={generate} disabled={loading} className="focus-ring min-h-11 rounded-lg bg-[var(--brand-dark)] px-4 text-sm font-semibold text-white disabled:opacity-50">{loading ? "തയ്യാറാക്കുന്നു…" : result ? "വീണ്ടും ശ്രമിക്കുക" : "ശുപാർശ തയ്യാറാക്കുക"}</button></div>{error && <p className="mt-3 text-sm text-[#a43b25]" role="alert">{error}</p>}{result && !error && <div className="mt-4 space-y-3 text-sm">{stale && <p className="rounded-lg bg-[#fff3e0] p-3" role="alert">ഈ നിർദ്ദേശം പഴയ പരാതിപ്പതിപ്പിനുള്ളതാണ്. പകർത്തുകയോ ഫോമിലേക്ക് ചേർക്കുകയോ ചെയ്യുന്നതിന് മുമ്പ് വീണ്ടും തയ്യാറാക്കുക.</p>}{Object.entries(result).filter(([key]) => !key.toLowerCase().includes("draft") && key !== "limitations").map(([key, value]) => <div key={key}><strong>{key}</strong><p className="whitespace-pre-wrap">{Array.isArray(value) ? value.map(item => typeof item === "object" ? JSON.stringify(item) : String(item)).join("\n") : String(value)}</p></div>)}<label className="block font-semibold">കരട് തിരുത്തുക<textarea className="focus-ring mt-1 min-h-28 w-full rounded-lg border border-[var(--border)] bg-white p-3 font-normal" value={draft} onChange={e => { setDraft(e.target.value); setCopyState("idle"); }} /></label><div className="flex flex-wrap gap-2"><button type="button" disabled={copyDisabled} className="focus-ring rounded-lg border border-[var(--border)] bg-white px-3 py-2 disabled:cursor-not-allowed disabled:opacity-50" onClick={handleCopy}>{copyState === "copied" ? "പകർത്തി" : "പകർത്തുക"}</button>{onApplyDraft && <button type="button" disabled={copyDisabled} className="focus-ring rounded-lg bg-[var(--brand-dark)] px-3 py-2 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50" onClick={() => onApplyDraft(draft)}>ഫോമിലേക്ക് ചേർക്കുക</button>}</div>{copyDisabled && <p className="text-xs text-[var(--muted)]">{stale ? "പഴയ നിർദ്ദേശമാണ്; പുതിയ ശുപാർശ തയ്യാറാക്കുക." : "പകർത്താൻ ആദ്യം സാധുവായ കരട് തയ്യാറാക്കുക."}</p>}{copyState === "failed" && <p className="text-sm text-[#a43b25]" role="alert">പകർത്താൻ കഴിഞ്ഞില്ല. കരട് തിരഞ്ഞെടുത്ത് സ്വമേധയാ പകർത്തുക.</p>}</div>}</section>;
}
