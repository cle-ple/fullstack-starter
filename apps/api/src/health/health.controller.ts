import { Controller, Get } from "@nestjs/common";
import {
  HealthCheck,
  type HealthCheckResult,
  HealthCheckService,
  HealthIndicatorService,
  MemoryHealthIndicator,
} from "@nestjs/terminus";

import { DatabaseService } from "../db/database.service.ts";

const HEAP_LIMIT_BYTES = 512 * 1024 * 1024;
const DB_TIMEOUT_MS = 3000;

@Controller("health")
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly memory: MemoryHealthIndicator,
    private readonly indicator: HealthIndicatorService,
    private readonly db: DatabaseService,
  ) {}

  @Get()
  @HealthCheck()
  check(): Promise<HealthCheckResult> {
    return this.health.check([
      () => this.memory.checkHeap("memory_heap", HEAP_LIMIT_BYTES),
      () =>
        this.indicator
          .check("database")
          .attempt(async () => {
            await this.db.query("select 1");
          })
          .withTimeout(DB_TIMEOUT_MS),
    ]);
  }
}
