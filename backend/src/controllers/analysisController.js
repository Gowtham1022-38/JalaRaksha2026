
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

    // 8. Save analysis result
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

    const result = await pool.query(query, values);

    return res.status(201).json({
      success: true,
      message: "Water quality analysis completed and saved.",
      data: result.rows[0],
    });

  } catch (error) {
    next(error);
  }
};
