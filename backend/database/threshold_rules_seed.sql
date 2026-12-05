
-- JalaRaksha2026
-- Gowtham Module: Water Quality Analysis
-- Development test rules only.
-- These are NOT official water quality standards.

BEGIN;

INSERT INTO threshold_rules (
    parameter_code,
    parameter_name,
    unit,
    warning_min,
    warning_max,
    critical_min,
    critical_max,
    standard_reference,
    effective_from,
    is_active
)
SELECT
    'ph',
    'pH',
    'pH',
    6.5,
    8.5,
    6.0,
    9.0,
    'Illustrative development test rule - not an official standard',
    CURRENT_DATE,
    TRUE
WHERE NOT EXISTS (
    SELECT 1
    FROM threshold_rules
    WHERE parameter_code = 'ph'
      AND is_active = TRUE
      AND effective_from <= CURRENT_DATE
      AND (effective_to IS NULL OR effective_to >= CURRENT_DATE)
);

INSERT INTO threshold_rules (
    parameter_code,
    parameter_name,
    unit,
    warning_min,
    warning_max,
    critical_min,
    critical_max,
    standard_reference,
    effective_from,
    is_active
)
SELECT
    'tds',
    'Total Dissolved Solids',
    'mg/L',
    0,
    500,
    0,
    1000,
    'Illustrative development test rule - not an official standard',
    CURRENT_DATE,
    TRUE
WHERE NOT EXISTS (
    SELECT 1
    FROM threshold_rules
    WHERE parameter_code = 'tds'
      AND is_active = TRUE
      AND effective_from <= CURRENT_DATE
      AND (effective_to IS NULL OR effective_to >= CURRENT_DATE)
);

INSERT INTO threshold_rules (
    parameter_code,
    parameter_name,
    unit,
    warning_min,
    warning_max,
    critical_min,
    critical_max,
    standard_reference,
    effective_from,
    is_active
)
SELECT
    'turbidity',
    'Turbidity',
    'NTU',
    0,
    5,
    0,
    10,
    'Illustrative development test rule - not an official standard',
    CURRENT_DATE,
    TRUE
WHERE NOT EXISTS (
    SELECT 1
    FROM threshold_rules
    WHERE parameter_code = 'turbidity'
      AND is_active = TRUE
      AND effective_from <= CURRENT_DATE
      AND (effective_to IS NULL OR effective_to >= CURRENT_DATE)
);

COMMIT;
