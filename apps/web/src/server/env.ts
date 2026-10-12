import "server-only";

import { z } from "zod";

const DEV_API_URL = "http://localhost:3000";

export interface ServerEnv {
  API_URL: string;
}

export function serverEnv(): ServerEnv {
  const apiUrl =
    process.env.NODE_ENV === "production"
      ? z.url()
      : z.url().default(DEV_API_URL);
  return z.object({ API_URL: apiUrl }).parse(process.env);
}
