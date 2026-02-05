import { z } from "zod";
import "dotenv/config";

interface EnvSchemaType {
  PORT: number;
  NODE_ENV: "development" | "production";
  LOG_LEVEL: string;
  ALLOWED_ORIGINS: string[];
  METRICS_ENABLED: boolean;
}

const EnvSchema = z.object({
  PORT: z.coerce.number().default(3000),
  NODE_ENV: z.enum(["development", "production"]).default("development"),
  LOG_LEVEL: z.string().default("info"),
  ALLOWED_ORIGINS: z
    .string()
    .transform(v => v.split(","))
    .default(["http://localhost:3000"]),
  METRICS_ENABLED: z.coerce.boolean().default(false)
}) satisfies z.ZodType<EnvSchemaType>;

export const ENV_VARIABLES = EnvSchema.parse(process.env);
