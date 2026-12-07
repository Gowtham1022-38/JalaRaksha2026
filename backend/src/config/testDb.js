import pool from "./db.js";

async function testDatabase() {
  try {
    const result = await pool.query(
      "SELECT current_database()"
    );

    console.log("PostgreSQL Connected Successfully!");
    console.log("Database Name:", result.rows[0].current_database);

  } catch (error) {
    console.error("Database Connection Failed:", error.message);
  } finally {
    await pool.end();
  }
}

testDatabase();