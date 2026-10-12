import { Injectable, type OnApplicationShutdown } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PinoLogger } from "nestjs-pino";
import pg from "pg";

import type { Env } from "../config/env.ts";

@Injectable()
export class DatabaseService implements OnApplicationShutdown {
  private readonly pool: pg.Pool;

  constructor(config: ConfigService<Env, true>) {
    this.pool = new pg.Pool({
      connectionString: config.get("DATABASE_URL", { infer: true }),
    });
    // Root logger: this fires outside any request, so the request logger would attach a stale id.
    this.pool.on("error", (error) => {
      PinoLogger.root.error(
        { err: error, context: DatabaseService.name },
        "Idle database client error",
      );
    });
  }

  query<Row extends pg.QueryResultRow>(
    text: string,
    values?: unknown[],
  ): Promise<pg.QueryResult<Row>> {
    return this.pool.query<Row>(text, values);
  }

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}
