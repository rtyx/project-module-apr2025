import { toArtwork } from "../object-transform";
import { toPersonExpanded } from "../person-transform";
import { chunkText, roughTokens } from "./chunk";
import type { ChunkDoc, Lang } from "./types";

function joinNonEmpty(parts: Array<string | null | undefined>, sep = "\n\n"): string {
  return parts.filter(Boolean).map(String).map(s => s.trim()).filter(Boolean).join(sep);
}

function artworkText(a: ReturnType<typeof toArtwork>): string {
  return joinNonEmpty([
    a.titleDate || a.title,
    a.briefDescription,
    a.materialTechnique,
    a.dimensions,
    a.creditline,
    a.literature,
    a.provenanceWithoutDate,
    a.aboutProvenance,
    a.provenanceLiterature
  ]);
}

function personText(p: ReturnType<typeof toPersonExpanded>): string {
  const addr = (p.addresses || []).map(a => a.text).filter(Boolean).join(" • ");
  return joinNonEmpty([p.name, p.date, addr, p.gnd?.text]);
}

export function buildArtworkChunks(raw: any, lang: Lang): ChunkDoc[] {
  const a = toArtwork(raw, lang);
  const text = artworkText(a);
  if (!text) return [];

  const pieces = chunkText(text, { size: 1200, overlap: 150 });
  const onView =
    typeof a.onView === "string"
      ? /display|on\s*view/i.test(a.onView)
      : a.onView;

  return pieces.map((chunk, i) => ({
    id: `artwork:${a.id}:${lang}:${i}`,
    type: "artwork",
    sourceId: a.id,
    lang,
    chunk,
    tokens: roughTokens(chunk),
    title: a.title || a.titleDate,
    onView,
    personSort: a.personSort,
    categories: a.category?.label ? [a.category.label] : undefined,
    systematics: a.systematics?.label ? [a.systematics.label] : undefined
  }));
}

export function buildPersonChunks(raw: any, lang: Lang): ChunkDoc[] {
  const p = toPersonExpanded(raw, lang);
  const text = personText(p);
  if (!text) return [];

  const pieces = chunkText(text, { size: 1200, overlap: 150 });
  return pieces.map((chunk, i) => ({
    id: `person:${p.id}:${lang}:${i}`,
    type: "person",
    sourceId: p.id,
    lang,
    chunk,
    tokens: roughTokens(chunk),
    title: p.name,
    personSort: p.personSort
  }));
}
