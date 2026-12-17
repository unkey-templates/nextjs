import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

config({ path: ".env" });

const url = process.env.DATABASE_UNPOOLED_URL || process.env.DATABASE_URL;
if (!url) {
  throw new Error("Set DATABASE_UNPOOLED_URL or DATABASE_URL before running drizzle-kit.");
}

export default defineConfig({
  schema: ["./src/db/auth-schema.ts", "./src/db/app-schema.ts"],
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url },
});
