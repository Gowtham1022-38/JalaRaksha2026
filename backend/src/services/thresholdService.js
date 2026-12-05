
import pool from "../config/db.js";

export const getActiveThresholdRules = async () => {
  const query = `
    SELECT
      id,
      parameter_code,
      parameter_name,
      unit,
      warning_min,
      warning_max,
      critical_min,
      critical_max,
      standard_reference
    FROM threshold_rules
    WHERE is_active = TRUE
      AND effective_from <= CURRENT_DATE
      AND (
        effective_to IS NULL
        OR effective_to >= CURRENT_DATE
      )
    ORDER BY parameter_code;
  `;

  const result = await pool.query(query);

  return result.rows;
};
