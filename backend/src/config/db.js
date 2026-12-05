
import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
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
