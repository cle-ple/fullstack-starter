import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";

import { validateEnv } from "./config/env.ts";
import { HealthModule } from "./health/health.module.ts";
import { AppLoggerModule } from "./logging/logging.module.ts";
import { NotesModule } from "./notes/notes.module.ts";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: process.env["NODE_ENV"] === "test" ? ".env.test" : ".env",
      validate: validateEnv,
    }),
    AppLoggerModule,
    HealthModule,
    NotesModule,
  ],
})
export class AppModule {}
