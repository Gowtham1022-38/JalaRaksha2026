
import bcrypt from "bcrypt";
import pool from "../src/config/db.js";
// Get all users
export const getUsers = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, name, email, role, is_active, created_at
      FROM users
      ORDER BY id ASC
    `);

    res.status(200).json({
      success: true,
      users: result.rows,
    });
  } catch (error) {
    console.error("Get users error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch users",
    });
  }
};

// Create user by ADMIN
export const createManagedUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const allowedRoles = ["ADMIN", "OPERATOR", "REVIEWER", "VIEWER"];

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role",
      });
    }

    const existingUser = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, is_active, created_at`,
      [name, email, passwordHash, role]
    );

    res.status(201).json({
      success: true,
      message: "User created successfully",
      user: result.rows[0],
    });
  } catch (error) {
    console.error("Create user error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to create user",
    });
  }
};

// Update user details
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role } = req.body;

    const allowedRoles = ["ADMIN", "OPERATOR", "REVIEWER", "VIEWER"];

    if (!name || !email || !role || !allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Valid name, email and role are required",
      });
    }

    const existing = await pool.query(
      "SELECT id, email FROM users WHERE id = $1",
      [id]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const protectedAdminEmail = process.env.ADMIN_EMAIL;

if (existing.rows[0].email === protectedAdminEmail) {
  if (
    name !== process.env.ADMIN_NAME ||
    role !== "ADMIN" ||
    email !== protectedAdminEmail
  ) {
    return res.status(403).json({
      success: false,
      message: "Initial admin account cannot be modified",
    });
  }
}

    const result = await pool.query(
      `UPDATE users
       SET name = $1, email = $2, role = $3, updated_at = NOW()
       WHERE id = $4
       RETURNING id, name, email, role, is_active, updated_at`,
      [name, email, role, id]
    );

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      user: result.rows[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    console.error("Update user error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to update user",
    });
  }
};

// Deactivate user
export const deactivateUser = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `UPDATE users
       SET is_active = FALSE, updated_at = NOW()
       WHERE id = $1
       AND email <> $2
       RETURNING id, name, email, role, is_active`,
      [id, process.env.ADMIN_EMAIL]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found or protected admin account",
      });
    }

    res.status(200).json({
      success: true,
      message: "User deactivated successfully",
      user: result.rows[0],
    });
  } catch (error) {
    console.error("Deactivate user error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to deactivate user",
    });
  }
};
