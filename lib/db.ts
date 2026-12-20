import pg from "pg";
import {
  randomBytes,
  createHash,
  createCipheriv,
  createDecipheriv,
} from "node:crypto";
export const env = process.env;
const globalDb = globalThis as typeof globalThis & { pool?: pg.Pool };
const db = (globalDb.pool ??= new pg.Pool({
  connectionString: env.DATABASE_URL,
  max: 8,
}));
export async function rows(sql: string, ...params: unknown[]) {
  return (await db.query(sql, params)).rows;
}
export async function one(sql: string, ...params: unknown[]) {
  return (await rows(sql, ...params))[0];
}
export const token = () => randomBytes(32).toString("hex");
export const digest = (s: string) =>
  createHash("sha256").update(s).digest("hex");
export function seal(value: string) {
  const iv = randomBytes(12),
    cipher = createCipheriv(
      "aes-256-gcm",
      Buffer.from(env.TOKEN_KEY!, "hex"),
      iv,
    );
  return Buffer.concat([
    iv,
    cipher.update(value),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString("base64");
}
export function open(value: string) {
  const b = Buffer.from(value, "base64"),
    cipher = createDecipheriv(
      "aes-256-gcm",
      Buffer.from(env.TOKEN_KEY!, "hex"),
      b.subarray(0, 12),
    );
  cipher.setAuthTag(b.subarray(-16));
  return Buffer.concat([
    cipher.update(b.subarray(12, -16)),
    cipher.final(),
  ]).toString();
}
export function config() {
  return {
    ai: !!(
      env.AI_MODEL &&
      (env.AI_PROVIDER === "anthropic"
        ? env.ANTHROPIC_API_KEY
        : env.OPENAI_API_KEY || env.AI_BASE_URL)
    ),
    linkedin: !!(
      env.LINKEDIN_CLIENT_ID &&
      env.LINKEDIN_CLIENT_SECRET &&
      env.TOKEN_KEY?.length === 64
    ),
    billing: !!(
      env.STRIPE_SECRET_KEY &&
      env.STRIPE_PRICE_ID &&
      env.STRIPE_WEBHOOK_SECRET
    ),
    audit: !!env.AUDIT_HOSTS,
    image: !!env.FAL_KEY,
    video: !!env.FAL_KEY,
    mcp: !!(env.MCP_URL && env.MCP_TOOL),
  };
}
