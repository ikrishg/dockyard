import { dataSchema } from "$/utils/data-schema";
import { z } from "zod";

const newIssueUrl =
  "https://github.com/ikrishg/dockyard/issues/new?template=gh-automator.yaml";

export function slugify(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const issueSchema = z.object({
  // The slug becomes a file name, so it must never contain path characters.
  id: z
    .string()
    .regex(
      /^[a-z0-9]+(-[a-z0-9]+)*$/,
      "The slug can only use lowercase letters, numbers and single dashes"
    ),
  name: dataSchema.shape.name.min(1, "Name is required"),
  type: z.preprocess(
    (v) => (Array.isArray(v) ? v[0] : v),
    dataSchema.shape.type
  ),
  draft: z.preprocess((v) => {
    const first = Array.isArray(v) ? v[0] : v;
    return typeof first === "string" ? first === "true" : first;
  }, dataSchema.shape.draft),
  description: dataSchema.shape.description.min(1, "Description is required"),
  ys: dataSchema.shape.ys.min(1, "You ship is required"),
  ws: dataSchema.shape.ws.min(1, "We ship is required"),
  website: z.preprocess(
    (v) => v || null,
    dataSchema.shape.extern.shape.website
  ),
  "slack-link": dataSchema.shape.extern.shape.slack.shape.link,
  "slack-name": dataSchema.shape.extern.shape.slack.shape.name.min(
    1,
    "Slack channel is required"
  ),
  timeline: z.preprocess(
    (v, ctx) => {
      if (typeof v !== "string") return v;
      try {
        return JSON.parse(v);
      } catch {
        ctx.addIssue({ code: "custom", message: "Timeline is not valid JSON" });
        return z.NEVER;
      }
    },
    dataSchema.shape.timeline.refine(
      (runs) =>
        runs.every((run) => Date.parse(run.start) < Date.parse(run.end)),
      "Every run must end after it starts"
    )
  ),
});

export type IssueData = z.infer<typeof issueSchema>;

/** The UTC offset of an ISO timestamp, such as "-04:00". */
export function offsetOf(iso: string): string {
  return iso.match(/[+-]\d{2}:\d{2}$/)?.[0] ?? "+00:00";
}

/** An ISO timestamp as a datetime-local value on the clock of `offset`. */
export function toLocalInput(iso: string, offset: string): string {
  const [hours, minutes] = offset.slice(1).split(":").map(Number);
  const sign = offset.startsWith("-") ? -1 : 1;
  const shift = sign * (hours * 60 + minutes) * 60_000;

  return new Date(Date.parse(iso) + shift).toISOString().slice(0, 16);
}

/** Turn datetime-local values into ISO timestamps. Ends run to :59. */
export function formatIssueTimeline(
  timeline: { start: string; end: string }[],
  offset: string
): IssueData["timeline"] {
  return timeline.map(({ start, end }) => ({
    start: `${start}:00${offset}`,
    end: `${end}:59${offset}`,
  }));
}

/**
 * Build a GitHub new-issue URL with query params that match
 * `.github/ISSUE_TEMPLATE/gh-automator.yaml` field ids and dropdown option values.
 */
export function buildGitHubIssuePrefillUrl(data: IssueData): string {
  const url = new URL(newIssueUrl);

  url.searchParams.set("title", `[gh-automator] Program: ${data.name}`);
  url.searchParams.set("id", data.id);
  url.searchParams.set("name", data.name);
  url.searchParams.set("draft", String(data.draft));
  url.searchParams.set("type", data.type);
  url.searchParams.set("description", data.description);
  url.searchParams.set("ys", data.ys);
  url.searchParams.set("ws", data.ws);
  url.searchParams.set("website", data.website ?? "");
  url.searchParams.set("slack-link", data["slack-link"]);
  url.searchParams.set("slack-name", data["slack-name"]);
  url.searchParams.set("timeline", JSON.stringify(data.timeline));

  return url.toString();
}

/** The contents of `api/data/<id>.json` for an approved issue. */
export function toProgramData(
  issue: IssueData,
  existing?: z.infer<typeof dataSchema>
): z.infer<typeof dataSchema> {
  return dataSchema.parse({
    name: issue.name,
    type: issue.type,
    draft: issue.draft,
    description: issue.description,
    ys: issue.ys,
    ws: issue.ws,
    extern: {
      website: issue.website,
      slack: { link: issue["slack-link"], name: issue["slack-name"] },
    },
    timeline: issue.timeline,
    ships: existing?.ships ?? [],
  });
}
