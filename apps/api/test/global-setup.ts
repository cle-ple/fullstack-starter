import { existsSync, readFileSync } from "node:fs";

import pg from "pg";

import { validateEnv } from "../src/config/env.ts";

export default async function setup(): Promise<void> {
  if (existsSync(".env.test")) {
    process.loadEnvFile(".env.test");
  }
  const databaseUrl = validateEnv(process.env).DATABASE_URL;
  const name = new URL(databaseUrl).pathname.slice(1);
  if (!/^[a-z0-9_]+$/.test(name)) {
    throw new Error(`Unsafe database name: ${name}`);
  }

  const admin = new URL(databaseUrl);
  admin.pathname = "/postgres";
  const adminClient = new pg.Client({ connectionString: admin.toString() });
  await adminClient.connect();
  try {
    const exists = await adminClient.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [name],
    );
    if (exists.rowCount === 0) {
      await adminClient.query(`CREATE DATABASE ${name}`);
    }
  } finally {
    await adminClient.end();
  }

  const client = new pg.Client({ connectionString: databaseUrl });
  await client.connect();
  try {
    await client.query(
      readFileSync(new URL("../schema.sql", import.meta.url), "utf8"),
    );
  } finally {
    await client.end();
  }
}
