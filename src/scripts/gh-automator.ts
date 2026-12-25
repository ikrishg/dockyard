import { parseIssue } from "@github/issue-parser";
import fs from "fs";
import path from "path";
import { z } from "zod";
import { issueSchema, toProgramData } from "$/lib/config/gh-automator";
import { dataSchema } from "../utils/data-schema";

const { GITHUB_EVENT_PATH } = process.env;

if (!GITHUB_EVENT_PATH) {
  throw new Error("GITHUB_EVENT_PATH is not set. Run this from GitHub Actions.");
}

// Read the issue from the event, not from the API: this is the text as it was
// when a maintainer added the approval label. Later edits are not approved.
const event = JSON.parse(fs.readFileSync(GITHUB_EVENT_PATH, "utf-8"));

const template = fs.readFileSync(
  path.join(
    process.cwd(),
    ".github",
    "ISSUE_TEMPLATE",
    "gh-automator.yaml"
  ),
  "utf-8"
);

const result = issueSchema.safeParse(
  parseIssue(event.issue.body ?? "", template)
);

if (!result.success) {
  console.error(
    `Issue #${event.issue.number} is not valid:\n${z.prettifyError(result.error)}`
  );
  process.exit(1);
}

const issue = result.data;
const filePath = path.join(process.cwd(), "api", "data", `${issue.id}.json`);
const existing = fs.existsSync(filePath)
  ? dataSchema.parse(JSON.parse(fs.readFileSync(filePath, "utf-8")))
  : undefined;

fs.writeFileSync(
  filePath,
  JSON.stringify(toProgramData(issue, existing), null, 2) + "\n",
  "utf-8"
);

console.log(`${existing ? "Updated" : "Created"} ${filePath}`);
