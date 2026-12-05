
const STATUSES = {
  NORMAL: "WITHIN_CONFIGURED_RANGE",
  WARNING: "WARNING",
  CRITICAL: "CRITICAL",
  UNKNOWN: "UNKNOWN",
};

// Compare one reading against its configured threshold.
function evaluateParameter(value, rule) {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(Number(value)) ||
    !rule
  ) {
    return "UNKNOWN";
  }

  const reading = Number(value);

  const {
    warning_min,
    warning_max,
    critical_min,
    critical_max,
  } = rule;

  // A rule must define at least one warning and one
  // critical boundary for meaningful comparison.
  if (
    (warning_min === null || warning_min === undefined) &&
    (warning_max === null || warning_max === undefined)
  ) {
    return "UNKNOWN";
  }

  if (
    (critical_min === null || critical_min === undefined) &&
    (critical_max === null || critical_max === undefined)
  ) {
    return "UNKNOWN";
  }

  const below = (v, min) =>
    min !== null && min !== undefined && v < Number(min);

  const above = (v, max) =>
    max !== null && max !== undefined && v > Number(max);

  const critical =
    below(reading, critical_min) ||
    above(reading, critical_max);

  if (critical) {
    return STATUSES.CRITICAL;
  }

  const warning =
    below(reading, warning_min) ||
    above(reading, warning_max);

  if (warning) {
    return STATUSES.WARNING;
  }

  return STATUSES.NORMAL;
}

// Analyse all supplied readings.
export function analyzeWaterQuality({
  readings,
  rules,
  readingTimestamp,
  maxAgeMinutes = 1440,
}) {
  if (!readings || !Array.isArray(rules)) {
    throw new Error("Readings and rules are required.");
  }

  const timestamp = new Date(readingTimestamp).getTime();
  const now = Date.now();

  if (
    !Number.isFinite(timestamp) ||
    timestamp > now ||
    now - timestamp > maxAgeMinutes * 60 * 1000
  ) {
    return {
      overall_status: STATUSES.UNKNOWN,
      message: "Reading is missing, invalid, future-dated or stale.",
      parameter_results: [],
    };
  }

  if (rules.length === 0) {
    return {
      overall_status: STATUSES.UNKNOWN,
      message: "No active threshold rules available.",
      parameter_results: [],
    };
  }

  const parameterResults = rules.map((rule) => {
    const value = readings[rule.parameter_code];

    const status = evaluateParameter(value, rule);

    return {
      parameter_code: rule.parameter_code,
      parameter_name: rule.parameter_name,
      measured_value: value ?? null,
      unit: rule.unit,
      status,
    };
  });

  const statuses = parameterResults.map(
    (item) => item.status
  );

  let overallStatus = STATUSES.NORMAL;

  if (statuses.includes(STATUSES.CRITICAL)) {
    overallStatus = STATUSES.CRITICAL;
  } else if (statuses.includes(STATUSES.WARNING)) {
    overallStatus = STATUSES.WARNING;
  } else if (statuses.includes(STATUSES.UNKNOWN)) {
    overallStatus = STATUSES.UNKNOWN;
  }

  return {
    overall_status: overallStatus,
    message: "Water quality analysis completed.",
    parameter_results: parameterResults,
    analyzed_at: new Date().toISOString(),
  };
}
