import {
  type INestApplication,
  StandardSchemaValidationPipe,
} from "@nestjs/common";
import helmet from "helmet";
import { Logger } from "nestjs-pino";

export function setupApp(app: INestApplication): void {
  app.useLogger(app.get(Logger));
  app.use(helmet());
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  app.enableShutdownHooks();
}
