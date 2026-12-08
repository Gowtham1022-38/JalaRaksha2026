-- Fresh Neon PostgreSQL schema for the current JalaRaksha API.
-- Schema only: no user accounts, readings, alerts, or threshold values are seeded.
-- Apply once to a new, empty database. This does not migrate an existing database.

BEGIN;

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'VIEWER',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT valid_user_role
    CHECK (role IN ('ADMIN', 'OPERATOR', 'REVIEWER', 'VIEWER'))
);

CREATE TABLE IF NOT EXISTS water_sources (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  type VARCHAR(100),
  location TEXT,
  latitude NUMERIC(10, 7),
  longitude NUMERIC(10, 7),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sensor_readings (
  id BIGSERIAL PRIMARY KEY,
  source_id INTEGER NOT NULL REFERENCES water_sources(id),
  ph NUMERIC(12, 4),
  tds NUMERIC(12, 4),
  turbidity NUMERIC(12, 4),
  water_level NUMERIC(12, 4),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS threshold_rules (
  id BIGSERIAL PRIMARY KEY,
  parameter_code VARCHAR(50) NOT NULL,
  parameter_name VARCHAR(100) NOT NULL,
  unit VARCHAR(30) NOT NULL,
  warning_min NUMERIC(12, 4),
  warning_max NUMERIC(12, 4),
  critical_min NUMERIC(12, 4),
  critical_max NUMERIC(12, 4),
  standard_reference VARCHAR(255) NOT NULL,
  effective_from DATE NOT NULL,
  effective_to DATE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (warning_min IS NULL OR warning_max IS NULL OR warning_min <= warning_max),
  CHECK (critical_min IS NULL OR critical_max IS NULL OR critical_min <= critical_max),
  CHECK (effective_to IS NULL OR effective_to >= effective_from)
);

CREATE TABLE IF NOT EXISTS analysis_results (
  id BIGSERIAL PRIMARY KEY,
  reading_id BIGINT NOT NULL REFERENCES sensor_readings(id),
  source_id BIGINT NOT NULL REFERENCES water_sources(id),
  overall_status VARCHAR(40) NOT NULL,
  parameter_results JSONB NOT NULL,
  analysis_notes TEXT,
  analyzed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (
    overall_status IN (
      'WITHIN_CONFIGURED_RANGE',
      'WARNING',
      'CRITICAL',
      'UNKNOWN'
    )
  )
);

CREATE TABLE IF NOT EXISTS alerts (
  id BIGSERIAL PRIMARY KEY,
  analysis_id BIGINT REFERENCES analysis_results(id),
  source_id INTEGER REFERENCES water_sources(id),
  parameter_code VARCHAR(50),
  severity VARCHAR(20) NOT NULL DEFAULT 'WARNING',
  status VARCHAR(20) NOT NULL DEFAULT 'OPEN',
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  acknowledged_by INTEGER REFERENCES users(id),
  acknowledged_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT valid_alert_severity
    CHECK (severity IN ('NORMAL', 'WARNING', 'CRITICAL')),
  CONSTRAINT valid_alert_status
    CHECK (status IN ('OPEN', 'ACKNOWLEDGED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'))
);

CREATE TABLE IF NOT EXISTS inspection_notes (
  id BIGSERIAL PRIMARY KEY,
  alert_id BIGINT NOT NULL REFERENCES alerts(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id),
  note TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS corrective_actions (
  id BIGSERIAL PRIMARY KEY,
  alert_id BIGINT NOT NULL REFERENCES alerts(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id),
  action TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'OPEN',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMPTZ,
  CONSTRAINT valid_action_status
    CHECK (status IN ('OPEN', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'))
);

CREATE INDEX IF NOT EXISTS idx_threshold_parameter
  ON threshold_rules(parameter_code);
CREATE INDEX IF NOT EXISTS idx_analysis_reading
  ON analysis_results(reading_id);
CREATE INDEX IF NOT EXISTS idx_analysis_source
  ON analysis_results(source_id);
CREATE INDEX IF NOT EXISTS idx_analysis_status
  ON analysis_results(overall_status);
CREATE INDEX IF NOT EXISTS idx_analysis_date
  ON analysis_results(analyzed_at);
CREATE INDEX IF NOT EXISTS idx_sensor_readings_source_date
  ON sensor_readings(source_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_alert_status
  ON alerts(status);
CREATE INDEX IF NOT EXISTS idx_alert_severity
  ON alerts(severity);
CREATE INDEX IF NOT EXISTS idx_alert_source
  ON alerts(source_id);
CREATE INDEX IF NOT EXISTS idx_alert_analysis
  ON alerts(analysis_id);

COMMIT;
