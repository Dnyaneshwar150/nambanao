import { readdir, readFile } from "node:fs/promises";
import { pool } from "../src/db/pool.js";

// Runs every .sql file in dbscripts/ in filename order: `pnpm --filter api db:scripts`.
// Each script must be safe to re-run.
const dir = new URL("../dbscripts/", import.meta.url);
const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();

try {
  for (const file of files) {
    console.log(`[db] running ${file}`);
    await pool.query(await readFile(new URL(file, dir), "utf8"));
  }
  console.log(`[db] done, ${files.length} script(s) applied`);
} finally {
  await pool.end();
}
