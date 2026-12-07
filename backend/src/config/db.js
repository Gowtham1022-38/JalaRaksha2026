
import pg from "pg";
import dotenv from "dotenv";

dotenv.config({ path: "backend/.env" });

const { Pool } = pg;

const pool = new Pool({
  host: process.env.PGHOST || process.env.DB_HOST,
  port: Number(process.env.PGPORT || process.env.DB_PORT || 5432),
  user: process.env.PGUSER || process.env.DB_USER,
  password: process.env.PGPASSWORD || process.env.DB_PASSWORD,
  database: process.env.PGDATABASE || process.env.DB_NAME,
});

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
