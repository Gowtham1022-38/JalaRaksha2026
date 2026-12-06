
import pool from "../config/db.js";

const allowedStatuses = [
  "WITHIN_CONFIGURED_RANGE",
  "WARNING",
  "CRITICAL",
  "UNKNOWN",
];

export const getAnalysisHistory = async (req, res, next) => {
  try {
    const page = Number.parseInt(req.query.page ?? "1", 10);
    const limit = Number.parseInt(req.query.limit ?? "10", 10);
    const status = req.query.status
      ? String(req.query.status).toUpperCase()
      : null;

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Page must be >= 1 and limit must be between 1 and 100.",
      });
    }

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status filter.",
        allowedStatuses,
      });
    }

    const offset = (page - 1) * limit;

    const countQuery = `
      SELECT COUNT(*) AS total
      FROM analysis_results
      WHERE ($1::text IS NULL OR overall_status = $1);
    `;

    const historyQuery = `
      SELECT
        id,
        reading_id,
        source_id,
        overall_status,
        parameter_results,
        analysis_notes,
        analyzed_at
      FROM analysis_results
      WHERE ($1::text IS NULL OR overall_status = $1)
      ORDER BY analyzed_at DESC, id DESC
      LIMIT $2
      OFFSET $3;
    `;

    const [countResult, historyResult] = await Promise.all([
      pool.query(countQuery, [status]),
      pool.query(historyQuery, [status, limit, offset]),
    ]);

    const totalRecords = Number(countResult.rows[0].total);
    const totalPages = Math.ceil(totalRecords / limit);

    return res.status(200).json({
      success: true,
      message: "Analysis history retrieved successfully.",
      filters: {
        status,
      },
      pagination: {
        page,
        limit,
        totalRecords,
        totalPages,
      },
      data: historyResult.rows,
    });
  } catch (error) {
    next(error);
  }
};
