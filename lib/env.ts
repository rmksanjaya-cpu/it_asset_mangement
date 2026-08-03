import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  DATABASE_URL: z.string().default("file:./dev.db"),
  SESSION_SECRET: z
    .string()
    .min(32, "SESSION_SECRET must be at least 32 characters long for cryptographic security")
    .default("itam-enterprise-secure-session-secret-key-32-chars-min!#"),
  CSRF_SECRET: z
    .string()
    .min(32, "CSRF_SECRET must be at least 32 characters long")
    .default("itam-enterprise-secure-csrf-secret-key-32-chars-min!#"),
  MAX_UPLOAD_SIZE_MB: z.coerce.number().min(1).max(50).default(10),
  RATE_LIMIT_ENABLED: z
    .string()
    .transform((val) => val === "true" || val === "1")
    .default("true"),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error("❌ Invalid environment variables:", parsedEnv.error.format());
  if (process.env.NODE_ENV === "production") {
    throw new Error("Invalid environment configuration. Check your .env file.");
  }
}

export const env = parsedEnv.success ? parsedEnv.data : envSchema.parse({});
