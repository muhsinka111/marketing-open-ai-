import pg from "pg";
import { readFile } from "node:fs/promises";
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
await db.query(
  await readFile(new URL("./schema.sql", import.meta.url), "utf8"),
);
await db.end();
