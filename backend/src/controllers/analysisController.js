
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

    // Validate IDs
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

    // Validate readings object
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

    // Validate timestamp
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

    // Fetch threshold rules
    const rules = await getActiveThresholdRules();

    // Perform analysis
    const analysis = analyzeWaterQuality({
      readings,
      rules,
      readingTimestamp,
    });

    // Save analysis result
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
