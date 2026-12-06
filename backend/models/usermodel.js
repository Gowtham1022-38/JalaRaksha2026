
import pool from "../src/config/db.js";

// Create a new user
export const createUser = async (
  name,
  email,
  passwordHash,
  role = "VIEWER"
) => {
  const query = `
    INSERT INTO users (name, email, password_hash, role)
    VALUES ($1, $2, $3, $4)
    RETURNING id, name, email, role, is_active, created_at
  `;

  const values = [name, email, passwordHash, role];

  const result = await pool.query(query, values);
  return result.rows[0];
};

// Find user by email
export const findUserByEmail = async (email) => {
  const query = `
    SELECT *
    FROM users
    WHERE email = $1
  `;

  const result = await pool.query(query, [email]);
  return result.rows[0];
};

// Find user by ID
export const findUserById = async (id) => {
  const query = `
    SELECT id, name, email, role, is_active, created_at, updated_at
    FROM users
    WHERE id = $1
  `;

  const result = await pool.query(query, [id]);
  return result.rows[0];
};

// Get all users
export const getAllUsers = async () => {
  const query = `
    SELECT id, name, email, role, is_active, created_at
    FROM users
    ORDER BY id ASC
  `;

  const result = await pool.query(query);
  return result.rows;
};
