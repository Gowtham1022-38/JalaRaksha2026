import pool from "../../config/db.js";
export const updateAlertStatus = async (req, res, next) => {
  let client;
  let transactionStarted = false;

  try {
    const { id } = req.params;
    const { status, action_by } = req.body;

    const allowedStatuses = [
      "NEW",
      "ACKNOWLEDGED",
      "INVESTIGATING",
      "RESOLVED",
      "CLOSED",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid alert status.",
      });
    }

    if (typeof action_by !== "string" || !action_by.trim()) {
      return res.status(400).json({
        success: false,
        message: "action_by is required.",
      });
    }

    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    const oldAlert = await client.query(
      "SELECT * FROM alerts WHERE id = $1 FOR UPDATE",
      [id]
    );

    if (oldAlert.rows.length === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return res.status(404).json({
        success: false,
        message: "Alert not found.",
      });
    }

    const previousStatus = oldAlert.rows[0].status;

    const updatedAlert = await client.query(
      `UPDATE alerts
       SET status = $1,
           updated_at = CURRENT_TIMESTAMP,
           resolved_at = CASE
             WHEN $1 = 'RESOLVED' THEN CURRENT_TIMESTAMP
             ELSE resolved_at
           END,
           closed_at = CASE
             WHEN $1 = 'CLOSED' THEN CURRENT_TIMESTAMP
             ELSE closed_at
           END
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );

    await client.query(
      `INSERT INTO alert_history
       (alert_id, previous_status, new_status, action_by, action_description)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        id,
        previousStatus,
        status,
        action_by.trim(),
        `Alert status changed from ${previousStatus} to ${status}`,
      ]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(200).json({
      success: true,
      message: "Alert status updated successfully.",
      data: updatedAlert.rows[0],
    });

  } catch (error) {
    if (client && transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Transaction rollback failed:", rollbackError);
      }
    }

    next(error);

  } finally {
    if (client) {
      client.release();
    }
  }
};

export const addCorrectiveAction = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      action_description,
      assigned_to,
      due_date,
    } = req.body;

    if (
      typeof action_description !== "string" ||
      !action_description.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Action description is required.",
      });
    }

    const result = await pool.query(
      `INSERT INTO alert_corrective_actions
       (alert_id, action_description, assigned_to, due_date)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        id,
        action_description.trim(),
        assigned_to || null,
        due_date || null,
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Corrective action added successfully.",
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

export const addInspectionNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { note, inspected_by } = req.body;

    if (typeof note !== "string" || !note.trim()) {
      return res.status(400).json({
        success: false,
        message: "Inspection note is required.",
      });
    }

    if (typeof inspected_by !== "string" || !inspected_by.trim()) {
      return res.status(400).json({
        success: false,
        message: "inspected_by is required.",
      });
    }

    const result = await pool.query(
      `INSERT INTO alert_inspection_notes
       (alert_id, note, inspected_by)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [id, note.trim(), inspected_by.trim()]
    );

    return res.status(201).json({
      success: true,
      message: "Inspection note added successfully.",
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

export const getAlertById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT *
       FROM alerts
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Alert not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};
export const getAllAlerts = async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT *
      FROM alerts
      ORDER BY created_at DESC
    `);

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
};
export const getInspectionNotes = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT *
       FROM alert_inspection_notes
       WHERE alert_id = $1
       ORDER BY created_at DESC`,
      [id]
    );

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
};
export const getCorrectiveActions = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT *
       FROM alert_corrective_actions
       WHERE alert_id = $1
       ORDER BY created_at DESC`,
      [id]
    );

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
};
export const updateCorrectiveActionStatus = async (req, res, next) => {
  try {
    const { id, actionId } = req.params;
    const { action_status } = req.body;

    const allowedStatuses = [
      "PENDING",
      "IN_PROGRESS",
      "COMPLETED",
    ];

    if (!allowedStatuses.includes(action_status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid corrective action status.",
      });
    }

    const result = await pool.query(
      `UPDATE alert_corrective_actions
       SET action_status = $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2 AND alert_id = $3
       RETURNING *`,
      [action_status, actionId, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Corrective action not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Corrective action status updated successfully.",
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};