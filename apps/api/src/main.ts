import { Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";

import { AppModule } from "./app.module.ts";
import type { Env } from "./config/env.ts";
import { setupApp } from "./setup.ts";

const app = await NestFactory.create(AppModule, { bufferLogs: true });
setupApp(app);
app.flushLogs();

const config = app.get<ConfigService<Env, true>>(ConfigService);
const port = config.get("PORT", { infer: true });
await app.listen(port);
new Logger("Bootstrap").log(`Listening on port ${String(port)}`);
