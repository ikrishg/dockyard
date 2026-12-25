import {
  listPrograms,
  type ProgramData,
  type ProgramSummary,
} from "$/utils/programs";

export type DataListElement = ProgramSummary;
export type Status = ProgramSummary["status"];
export type Type = ProgramSummary["type"];

export const types: Type[] = ["flagship", "ysws"];

// The site bundles the same files the public API serves, so it keeps working
// when the API domain is down. Every merge to main rebuilds both.
const files = import.meta.glob<ProgramData>("/api/data/*.json", {
  eager: true,
  import: "default",
});

const programs: Record<string, ProgramData> = Object.fromEntries(
  Object.entries(files).map(([path, data]) => [
    path.slice(path.lastIndexOf("/") + 1, -".json".length),
    data,
  ])
);

export const getPrograms = (now: Date) => listPrograms(programs, now);

export const getProgram = (id: string): ProgramData | undefined =>
  Object.hasOwn(programs, id) ? programs[id] : undefined;
