import { randomUUID } from "node:crypto";

import { ConfigService } from "@nestjs/config";
import { LoggerModule } from "nestjs-pino";

import type { Env } from "../config/env.ts";

export const AppLoggerModule = LoggerModule.forRootAsync({
  inject: [ConfigService],
  useFactory: (config: ConfigService<Env, true>) => ({
    pinoHttp: {
      level: config.get("LOG_LEVEL", { infer: true }),
      ...(config.get("NODE_ENV", { infer: true }) === "development"
        ? {
            transport: {
              target: "pino-pretty",
              options: { singleLine: true, ignore: "pid,hostname" },
            },
          }
        : {}),
      genReqId: (_req, res) => {
        const id = randomUUID();
        res.setHeader("x-request-id", id);
        return id;
      },
      autoLogging: { ignore: (req) => req.url === "/health" },
      customLogLevel: (_req, res, error) => {
        if (error || res.statusCode >= 500) {
          return "error";
        }
        return res.statusCode >= 400 ? "warn" : "info";
      },
      serializers: {
        req: (req: { id: unknown; method: string; url: string }) => ({
          id: req.id,
          method: req.method,
          url: req.url,
        }),
        res: (res: { statusCode: number }) => ({
          statusCode: res.statusCode,
        }),
      },
    },
  }),
});
