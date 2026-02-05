import pino from "pino";
import { ENV_VARIABLES } from "../configs/env-variables.config";

export const logger = pino({
  level: ENV_VARIABLES.LOG_LEVEL || "info",
  transport: ENV_VARIABLES.NODE_ENV !== "production" ? { target: "pino-pretty" } : undefined
});