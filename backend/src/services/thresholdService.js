
import pool from "../config/db.js";

// Validate one threshold rule
export const validateThresholdRule = (rule) => {
  const {
    parameter_code,
    warning_min,
    warning_max,
    critical_min,
    critical_max,
  } = rule;

  if (!parameter_code) {
    throw new Error("Threshold parameter_code is missing.");
  }

  const values = {
    warning_min,
    warning_max,
    critical_min,
    critical_max,
  };

  // All four limits must be valid numbers
  for (const [key, value] of Object.entries(values)) {
    if (
      value === null ||
      value === undefined ||
      value === "" ||
      !Number.isFinite(Number(value))
    ) {
      throw new Error(
        `Invalid ${key} for parameter: ${parameter_code}`
      );
    }
  }

  const warningMin = Number(warning_min);
  const warningMax = Number(warning_max);
  const criticalMin = Number(critical_min);
  const criticalMax = Number(critical_max);

  // Validate range order
  if (
    criticalMin > warningMin ||
    warningMin > warningMax ||
    warningMax > criticalMax
  ) {
    throw new Error(
      `Invalid threshold range configuration for: ${parameter_code}`
    );
  }

  return true;
};

// Fetch active threshold rules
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

  // Validate every active rule
  result.rows.forEach(validateThresholdRule);

  return result.rows;
};
