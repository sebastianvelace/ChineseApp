import catalog from "@/content/exams/catalog.json";
import type { Localized } from "./types";

export type MockExamEntry = { level: number; id: string; title: Localized };
type CatalogRow = { level: number; examId: string; title: Localized };

/** Mock exam ids and titles, so lists don't load the exams themselves (several MB). */
export function mockExamCatalog(hskLevel: number): readonly MockExamEntry[] {
  // Rows say examId, not id: content ids must be unique across files.
  return (catalog.exams as CatalogRow[]).filter(({ level }) => level === hskLevel).map(({ examId, ...row }) => ({ ...row, id: examId }));
}
