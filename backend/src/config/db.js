
import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  host: process.env.PGHOST,
  port: process.env.PGPORT,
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
pool.connect()
  .then((client) => {
    console.log("DATABASE CONNECTION SUCCESSFUL!");
    client.release();
  })
  .catch((error) => {
    console.error("DATABASE CONNECTION ERROR:", error.message);
  });
export default pool;
