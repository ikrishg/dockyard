import { parseIssue } from "@github/issue-parser";
import { describe, expect, test } from "bun:test";
import fs from "fs";
import {
  buildGitHubIssuePrefillUrl,
  formatIssueTimeline,
  issueSchema,
  offsetOf,
  slugify,
  toLocalInput,
  toProgramData,
} from "./gh-automator";

const template = fs.readFileSync(
  ".github/ISSUE_TEMPLATE/gh-automator.yaml",
  "utf-8"
);

const fields = {
  id: "endpointer",
  name: "Endpointer",
  type: "ysws",
  draft: "false",
  description: "Ship a REST API",
  ys: "REST API with documentation",
  ws: "Cloud Credits / RPI ($40)",
  website: "https://endpointer.hackclub.com/",
  "slack-link": "https://hackclub.slack.com/archives/C097M5JRT7F",
  "slack-name": "endpointer",
  timeline:
    '[{"start":"2025-07-30T00:00:00-04:00","end":"2025-08-12T23:59:59-04:00"}]',
};

/** Render fields the way GitHub renders a submitted issue form. */
function issueBody(values: Record<string, string>) {
  const labels = [...template.matchAll(/id: (\S+)[\s\S]*?label: (.+)/g)];
  return labels
    .map(([, id, label]) => `### ${label}\n\n${values[id] || "_No response_"}`)
    .join("\n\n");
}

const parse = (values: Record<string, string>) =>
  issueSchema.safeParse(parseIssue(issueBody(values), template));

describe("issue to program", () => {
  test("a filled-in issue becomes program data", () => {
    const issue = parse(fields);
    expect(issue.error).toBeUndefined();
    expect(toProgramData(issue.data!)).toMatchObject({
      name: "Endpointer",
      draft: false,
      extern: { slack: { name: "endpointer" } },
      ships: [],
    });
  });

  test("the website can be left out", () => {
    expect(parse({ ...fields, website: "" }).data?.website).toBeNull();
  });

  test("editing keeps the ships already on file", () => {
    const ships = [
      {
        name: "API",
        description: "One",
        url: "https://example.com",
        image: "https://example.com/a.png",
      },
    ];
    const issue = parse(fields).data!;
    const existing = { ...toProgramData(issue), ships };
    expect(toProgramData(issue, existing).ships).toEqual(ships);
  });

  test.each(["../../package", "a/b", "..", "Caps", ""])(
    "rejects %p as a slug",
    (id) => {
      expect(parse({ ...fields, id }).success).toBe(false);
    }
  );

  test("rejects links that are not web addresses", () => {
    expect(
      parse({ ...fields, website: "javascript:alert(1)" }).success
    ).toBe(false);
  });

  test("rejects broken, backwards and offset-free timelines", () => {
    for (const timeline of [
      "not json",
      "[]",
      '[{"start":"2025-08-12T00:00:00Z","end":"2025-07-30T00:00:00Z"}]',
      '[{"start":"2025-07-30T00:00:00","end":"2025-08-12T23:59:59"}]',
    ]) {
      expect(parse({ ...fields, timeline }).success).toBe(false);
    }
  });
});

describe("form helpers", () => {
  test("slugs are safe file names", () => {
    expect(slugify("  Summer of Making! ")).toBe("summer-of-making");
    expect(slugify("Café & Code")).toBe("cafe-code");
    expect(slugify("!!!")).toBe("");
  });

  test("times survive a round trip through the form", () => {
    const run = {
      start: "2025-06-25T00:00:00-08:00",
      end: "2025-07-17T23:59:59-08:00",
    };
    const offset = offsetOf(run.start);
    const local = {
      start: toLocalInput(run.start, offset),
      end: toLocalInput(run.end, offset),
    };
    expect(local).toEqual({ start: "2025-06-25T00:00", end: "2025-07-17T23:59" });
    expect(formatIssueTimeline([local], offset)).toEqual([run]);
  });

  test("half-hour offsets work", () => {
    expect(toLocalInput("2026-01-01T00:00:00Z", "+05:30")).toBe(
      "2026-01-01T05:30"
    );
  });

  test("the prefilled issue parses back to the same data", () => {
    const issue = parse(fields).data!;
    const params = new URL(buildGitHubIssuePrefillUrl(issue)).searchParams;
    expect(parse(Object.fromEntries(params)).data).toEqual(issue);
  });
});
