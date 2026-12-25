import fs from "fs";
import path from "path";
import { apiSchema } from "../utils/api-schema";
import { dataSchema } from "../utils/data-schema";
import { listPrograms, type ProgramData } from "../utils/programs";

const apiDir = path.join(process.cwd(), "api");
const dataDir = path.join(apiDir, "data");

const programs: Record<string, ProgramData> = {};

for (const file of fs.readdirSync(dataDir)) {
  if (!file.endsWith(".json")) continue;

  const content = fs.readFileSync(path.join(dataDir, file), "utf-8");
  programs[path.basename(file, ".json")] = dataSchema.parse(
    JSON.parse(content)
  );
}

const output = apiSchema.parse(listPrograms(programs, new Date()));
const outputPath = path.join(apiDir, "data.json");

fs.writeFileSync(outputPath, JSON.stringify(output, null, 2) + "\n", "utf-8");

console.log(`Wrote ${output.length} programs to ${outputPath}`);
