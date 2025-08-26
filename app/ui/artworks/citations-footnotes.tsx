"use client";
import type { Citation } from "./types";

export function CitationsFootnotes({ citations }: { citations: Citation[] }) {
  if (!citations?.length) return null;
  return (
    <ol className="mt-2 text-xs text-muted-foreground space-y-1">
      {citations.map(c => (
        <li key={c.n}>
          [{c.n}] {c.type}:{c.sourceId} {c.title ? `— ${c.title}` : ""} ({c.lang})
        </li>
      ))}
    </ol>
  );
}
