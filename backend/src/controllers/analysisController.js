
import pool from "../config/db.js";
import { getActiveThresholdRules } from "../services/thresholdService.js";
import { analyzeWaterQuality } from "../services/waterAnalysisService.js";

export const analyzeReading = async (req, res, next) => {
  try {
    const {
      reading_id,
      source_id,
      readings,
      readingTimestamp,
    } = req.body;

    // 1. Validate IDs
    const readingId = Number(reading_id);
    const sourceId = Number(source_id);

    if (
      !Number.isSafeInteger(readingId) ||
      readingId <= 0 ||
      !Number.isSafeInteger(sourceId) ||
      sourceId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid reading_id and source_id are required.",
      });
    }

    // 2. Validate readings object
    if (
      !readings ||
      typeof readings !== "object" ||
      Array.isArray(readings)
    ) {
      return res.status(400).json({
        success: false,
        message: "Readings must be a valid object.",
      });
    }

    // 3. Validate individual parameter readings
    const readingEntries = Object.entries(readings);

    if (readingEntries.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one water parameter reading is required.",
      });
    }

    for (const [parameterCode, value] of readingEntries) {
      if (
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        value < 0
      ) {
        return res.status(400).json({
          success: false,
          message: `Invalid value for ${parameterCode}. Reading must be a non-negative number.`,
        });
      }
    }

    // 4. Fetch active threshold rules
    const rules = await getActiveThresholdRules();

    // 5. Validate parameter names
    const allowedParameters = new Set(
      rules.map((rule) => rule.parameter_code)
    );

    for (const [parameterCode] of readingEntries) {
      if (!allowedParameters.has(parameterCode)) {
        return res.status(400).json({
          success: false,
          message: `Unknown water parameter: ${parameterCode}`,
        });
      }
    }

    // 6. Validate timestamp
    if (
      typeof readingTimestamp !== "string" ||
      !readingTimestamp.trim() ||
      !Number.isFinite(Date.parse(readingTimestamp))
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid readingTimestamp is required.",
      });
    }

    // 7. Perform water quality analysis
    const analysis = analyzeWaterQuality({
      readings,
      rules,
      readingTimestamp,
    });

    // 8. Verify the reading and source before persisting.
    // The project has both legacy water_readings and sensor_readings; support both safely.
    const [sourceResult, sensorResult, waterResult] = await Promise.all([
      pool.query("SELECT id FROM water_sources WHERE id = $1", [sourceId]),
      pool.query("SELECT id, source_id FROM sensor_readings WHERE id = $1", [readingId]),
      pool.query("SELECT id, source_id FROM water_readings WHERE id = $1", [readingId]),
    ]);

    if (sourceResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Water source not found." });
    }

    const linkedReading = sensorResult.rows[0] || waterResult.rows[0];
    if (!linkedReading) {
      return res.status(404).json({ success: false, message: "Reading not found." });
    }
    if (Number(linkedReading.source_id) !== sourceId) {
      return res.status(400).json({ success: false, message: "Reading does not belong to the selected source." });
    }

    // 9. Save analysis result and create non-duplicate active alerts.
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const query = `
      INSERT INTO analysis_results (
        reading_id,
        source_id,
        overall_status,
        parameter_results,
        analysis_notes
      )
      VALUES ($1, $2, $3, $4::jsonb, $5)
      RETURNING *;
    `;

      const values = [
        readingId,
        sourceId,
        analysis.overall_status,
        JSON.stringify(analysis.parameter_results),
        analysis.message,
      ];

      const result = await client.query(query, values);

      if (analysis.overall_status === "WARNING" || analysis.overall_status === "CRITICAL") {
        for (const parameter of analysis.parameter_results) {
          if (parameter.status !== "WARNING" && parameter.status !== "CRITICAL") continue;
          const activeAlert = await client.query(
            `SELECT id FROM alerts
             WHERE analysis_id IS NOT NULL
               AND source_id = $1
               AND parameter_code = $2
               AND status IN ('OPEN','ACKNOWLEDGED','IN_PROGRESS')
             LIMIT 1`,
            [sourceId, parameter.parameter_code]
          ).catch(() => ({ rows: [] }));

          if (activeAlert.rows.length === 0) {
            await client.query(
              `INSERT INTO alerts (analysis_id,source_id,parameter_code,severity,status,title,message)
               SELECT $1,$2,$3,$4,'OPEN',$5,$6
               WHERE to_regclass('public.alerts') IS NOT NULL`,
              [
                result.rows[0].id,
                sourceId,
                parameter.parameter_code,
                parameter.status,
                `${parameter.parameter_name} ${String(parameter.status).toLowerCase()}`,
                `${parameter.parameter_name} measured ${parameter.measured_value} ${parameter.unit}.`,
              ]
            ).catch(() => null);
          }
        }
      }

      await client.query("COMMIT");
      return res.status(201).json({
        success: true,
        message: "Water quality analysis completed and saved.",
        data: result.rows[0],
      });
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }

  } catch (error) {
    next(error);
  }
};
