
import pg from "pg";
import dotenv from "dotenv";

dotenv.config({ path: "backend/.env" });

const { Pool } = pg;

const pool = new Pool({
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT),
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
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
