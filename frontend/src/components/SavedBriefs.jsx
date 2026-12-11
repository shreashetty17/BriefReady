import React, { useEffect, useState } from "react";
import { supabase } from "../supabase.js";

export default function SavedBriefs({ onBack }) {
  const [briefs, setBriefs] = useState(null);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const { data, error: failure } = await supabase
        .from("saved_briefs").select("id, title, brief_text")
        .order("updated_at", { ascending: false }).abortSignal(controller.signal);
      if (controller.signal.aborted) return;
      if (failure) setError(failure.message);
      setBriefs(data ?? []);
    }
    void load();
    return () => controller.abort();
  }, []);

  const remove = async (id) => {
    if (!window.confirm("Delete this saved brief?")) return;
    setDeleting(id);
    setError("");
    try {
      const { error: failure } = await supabase.from("saved_briefs").delete().eq("id", id);
      if (failure) throw failure;
      setBriefs((items) => items.filter((item) => item.id !== id));
    } catch (failure) {
      setError(failure.message);
    } finally {
      setDeleting(null);
    }
  };

  return (
    <main className="mx-auto max-w-4xl space-y-5 px-5 py-10">
      <button onClick={onBack} className="text-sm text-[var(--forest)]">Back to workspace</button>
      <h1 className="text-3xl font-semibold">Saved briefs</h1>
      {error && <p role="alert">{error}</p>}
      {!briefs && <p role="status">Loading saved briefs…</p>}
      {briefs?.length === 0 && !error && <p>Save a copy from the Brief step to see it here.</p>}
      {briefs?.map((brief) => (
        <details key={brief.id} className="rounded-xl border border-[var(--line)] bg-white p-4">
          <summary className="cursor-pointer font-semibold">{brief.title}</summary>
          <pre className="my-4 whitespace-pre-wrap break-words font-sans text-sm">{brief.brief_text}</pre>
          <button disabled={deleting !== null} onClick={() => remove(brief.id)} className="text-sm underline">
            {deleting === brief.id ? "Deleting…" : "Delete saved copy"}
          </button>
        </details>
      ))}
    </main>
  );
}
