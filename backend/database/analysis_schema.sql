
-- JalaRaksha
-- Gowtham: Water Quality Analysis Module

-- 1. Threshold Rules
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

    is_active BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CHECK (
        warning_min IS NULL OR warning_max IS NULL
        OR warning_min <= warning_max
    ),

    CHECK (
        critical_min IS NULL OR critical_max IS NULL
        OR critical_min <= critical_max
    ),

    CHECK (
        effective_to IS NULL OR effective_to >= effective_from
    )
);

-- 2. Analysis Results
CREATE TABLE IF NOT EXISTS analysis_results (
    id BIGSERIAL PRIMARY KEY,

    reading_id BIGINT NOT NULL,
    source_id BIGINT NOT NULL,

    overall_status VARCHAR(40) NOT NULL,

    parameter_results JSONB NOT NULL,

    analysis_notes TEXT,

    analyzed_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    CHECK (
        overall_status IN (
            'WITHIN_CONFIGURED_RANGE',
            'WARNING',
            'CRITICAL',
            'UNKNOWN'
        )
    )
);

-- 3. Indexes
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
