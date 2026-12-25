import { describe, expect, test } from "bun:test";
import fs from "fs";
import { apiSchema } from "./api-schema";
import { dataSchema } from "./data-schema";
import { currentRun, listPrograms, type ProgramData } from "./programs";

const files = fs.readdirSync("api/data");
const programs: Record<string, ProgramData> = Object.fromEntries(
  files.map((file) => [
    file.replace(".json", ""),
    dataSchema.parse(JSON.parse(fs.readFileSync(`api/data/${file}`, "utf-8"))),
  ])
);

const run = (start: string, end: string) => ({
  start: `${start}T00:00:00Z`,
  end: `${end}T23:59:59Z`,
});

describe("listPrograms", () => {
  test("every file in api/data is valid and drafts are left out", () => {
    const list = listPrograms(programs, new Date());
    expect(apiSchema.safeParse(list).success).toBe(true);
    expect(list.length).toBe(
      Object.values(programs).filter((p) => !p.draft).length
    );
  });

  test("the order does not depend on the order files are read", () => {
    const reversed = Object.fromEntries(Object.entries(programs).reverse());
    const now = new Date("2025-07-10T12:00:00Z");
    expect(listPrograms(reversed, now)).toEqual(listPrograms(programs, now));
  });

  test("status follows the clock", () => {
    const active = (date: string) =>
      listPrograms(programs, new Date(date)).filter(
        (p) => p.status === "active"
      ).length;
    expect(active("2025-07-10T12:00:00Z")).toBeGreaterThan(0);
    expect(active("2020-01-01T00:00:00Z")).toBe(0);
  });
});

describe("currentRun", () => {
  const past = run("2025-01-01", "2025-01-31");
  const live = run("2025-03-01", "2025-03-31");
  const next = run("2025-05-01", "2025-05-31");

  test("prefers the live run, then the next one, then the last one", () => {
    const pick = (date: string) =>
      currentRun([next, past, live], new Date(`${date}T12:00:00Z`));
    expect(pick("2025-03-15")).toEqual(live);
    expect(pick("2025-04-15")).toEqual(next);
    expect(pick("2025-02-15")).toEqual(live);
    expect(pick("2025-06-15")).toEqual(next);
  });
});
