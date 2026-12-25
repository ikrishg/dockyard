import type { z } from "zod";
import { apiSchema } from "./api-schema";
import { dataSchema } from "./data-schema";

export type ProgramData = z.infer<typeof dataSchema>;
export type ProgramSummary = z.infer<typeof apiSchema.element>;

type Run = ProgramData["timeline"][number];

const time = (value: string) => new Date(value).getTime();

/**
 * Pick the run of a program that matters right now: the one in progress,
 * otherwise the next one to start, otherwise the most recent one.
 */
export function currentRun(timeline: Run[], now: Date): Run {
  const t = now.getTime();
  const byStart = [...timeline].sort((a, b) => time(a.start) - time(b.start));

  return (
    byStart.find((run) => time(run.start) <= t && time(run.end) >= t) ??
    byStart.find((run) => time(run.start) > t) ??
    byStart[byStart.length - 1]
  );
}

export function summarize(
  id: string,
  data: ProgramData,
  now: Date
): ProgramSummary {
  const run = currentRun(data.timeline, now);
  const active =
    time(run.start) <= now.getTime() && time(run.end) >= now.getTime();

  return {
    name: data.name,
    id,
    status: active ? "active" : "inactive",
    type: data.type,
    draft: data.draft,
    description: data.description,
    ys: data.ys,
    ws: data.ws,
    extern: data.extern,
    start: run.start,
    end: run.end,
  };
}

/**
 * Published programs, active first, then latest deadline first. Ties are broken
 * by id so the output never depends on the order files are read from disk.
 */
export function listPrograms(
  programs: Record<string, ProgramData>,
  now: Date
): ProgramSummary[] {
  return Object.entries(programs)
    .filter(([, data]) => !data.draft)
    .map(([id, data]) => summarize(id, data, now))
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === "active" ? -1 : 1;

      return time(b.end) - time(a.end) || (a.id < b.id ? -1 : 1);
    });
}
