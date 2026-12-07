// JalaRaksha
// Module 4: Alert & Issue Management

import pool from "../../config/db.js";

// Create alerts from analysis results
export const createAlertsFromAnalysis = async (analysis) => {
  const results = analysis.parameter_results || [];

  const alertResults = results.filter(
    (item) =>
      item.status === "WARNING" ||
      item.status === "CRITICAL"
  );

  const createdAlerts = [];

  for (const item of alertResults) {
    const query = `
      INSERT INTO alerts (
        analysis_id,
        reading_id,
        source_id,
        parameter_code,
        parameter_name,
        observed_value,
        unit,
        severity,
        reason
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      ON CONFLICT (source_id, parameter_code)
      WHERE status IN ('NEW', 'ACKNOWLEDGED', 'INVESTIGATING')
      DO NOTHING
      RETURNING *;
    `;

    const values = [
      analysis.id,
      analysis.reading_id,
      analysis.source_id,
      item.parameter_code,
      item.parameter_name,
      item.measured_value,
      item.unit,
      item.status,
      `${item.parameter_name} is outside the configured range.`,
    ];

    const result = await pool.query(query, values);

    if (result.rows.length > 0) {
      createdAlerts.push(result.rows[0]);
    }
  }

  return createdAlerts;
};