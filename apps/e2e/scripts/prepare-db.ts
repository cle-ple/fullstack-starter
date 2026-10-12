import { readFileSync } from "node:fs";

import pg from "pg";

const databaseUrl = process.env["E2E_DATABASE_URL"];
if (!databaseUrl) {
  throw new Error("E2E_DATABASE_URL is not set");
}

const target = new URL(databaseUrl);
const name = target.pathname.slice(1);
if (!/^[a-z0-9_]+$/.test(name)) {
  throw new Error(`Unsafe database name: ${name}`);
}

const admin = new URL(databaseUrl);
admin.pathname = "/postgres";

const client = new pg.Client({ connectionString: admin.toString() });
await client.connect();
try {
  await client.query(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`);
  await client.query(`CREATE DATABASE ${name}`);
} finally {
  await client.end();
}

const schema = readFileSync(
  new URL("../../api/schema.sql", import.meta.url),
  "utf8",
);
const database = new pg.Client({ connectionString: databaseUrl });
await database.connect();
try {
  await database.query(schema);
} finally {
  await database.end();
}
