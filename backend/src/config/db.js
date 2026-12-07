
import pg from "pg";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const { Pool } = pg;

// Load backend/.env reliably in local development
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendEnvPath = path.resolve(__dirname, "../../.env");

dotenv.config({ path: backendEnvPath });

const isProduction = process.env.NODE_ENV === "production";

const poolConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      ssl: isProduction
        ? { rejectUnauthorized: false }
        : undefined,
    }
  : {
      host: process.env.PGHOST || process.env.DB_HOST,
      port: Number(process.env.PGPORT || process.env.DB_PORT || 5432),
      user: process.env.PGUSER || process.env.DB_USER,
      password: process.env.PGPASSWORD || process.env.DB_PASSWORD,
      database: process.env.PGDATABASE || process.env.DB_NAME,
    };

const pool = new Pool(poolConfig);

pool.on("connect", () => {
  console.log("PostgreSQL database connected successfully!");
});

pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL error:", err.message);
});

export const testDatabaseConnection = async () => {
  try {
    const result = await pool.query(
      "SELECT NOW() AS current_time"
    );

    console.log("PostgreSQL Connected Successfully!");
    console.log("Database Time:", result.rows[0].current_time);

    return true;
  } catch (error) {
    console.error("Database Connection Failed:", error.message);
    return false;
  }
};

export default pool;
