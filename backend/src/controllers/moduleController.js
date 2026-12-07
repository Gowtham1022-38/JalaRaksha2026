import pool from "../config/db.js";

const pageLimit = (query) => {
  const page = Math.max(1, Number.parseInt(query.page || "1", 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit || "20", 10) || 20));
  return { page, limit, offset: (page - 1) * limit };
};

export const listSources = async (req, res, next) => {
  try {
    const { page, limit, offset } = pageLimit(req.query);
    const search = req.query.search ? `%${String(req.query.search).trim()}%` : null;
    const count = await pool.query(
      `SELECT COUNT(*) FROM water_sources WHERE ($1::text IS NULL OR name ILIKE $1 OR location ILIKE $1)`,
      [search]
    );
    const result = await pool.query(
      `SELECT s.*, COALESCE(r.reading_count, 0)::integer AS reading_count,
              r.last_reading_at
       FROM water_sources s
       LEFT JOIN (
         SELECT source_id, COUNT(*) AS reading_count, MAX(recorded_at) AS last_reading_at
         FROM sensor_readings GROUP BY source_id
       ) r ON r.source_id = s.id
       WHERE ($1::text IS NULL OR s.name ILIKE $1 OR s.location ILIKE $1)
       ORDER BY s.created_at DESC NULLS LAST, s.id DESC
       LIMIT $2 OFFSET $3`,
      [search, limit, offset]
    );
    const total = Number(count.rows[0].count);
    res.json({ success: true, data: result.rows, pagination: { page, limit, totalRecords: total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
};

export const createSource = async (req, res, next) => {
  try {
    const { name, type, location, latitude, longitude } = req.body;
    if (!name?.trim()) return res.status(400).json({ success: false, message: "Water source name is required" });
    const result = await pool.query(
      `INSERT INTO water_sources (name, type, location, latitude, longitude)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [name.trim(), type || null, location || null, latitude ?? null, longitude ?? null]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) { next(error); }
};

export const updateSource = async (req, res, next) => {
  try {
    const { name, type, location, latitude, longitude } = req.body;
    if (!name?.trim()) return res.status(400).json({ success: false, message: "Water source name is required" });
    const result = await pool.query(
      `UPDATE water_sources SET name=$1,type=$2,location=$3,latitude=$4,longitude=$5 WHERE id=$6 RETURNING *`,
      [name.trim(), type || null, location || null, latitude ?? null, longitude ?? null, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ success: false, message: "Water source not found" });
    res.json({ success: true, data: result.rows[0] });
  } catch (error) { next(error); }
};

export const listReadings = async (req, res, next) => {
  try {
    const { page, limit, offset } = pageLimit(req.query);
    const sourceId = req.query.source_id ? Number(req.query.source_id) : null;
    const count = await pool.query(
      `SELECT COUNT(*) FROM sensor_readings WHERE ($1::integer IS NULL OR source_id=$1)`,
      [sourceId]
    );
    const result = await pool.query(
      `SELECT r.*, s.name AS source_name, s.location AS source_location
       FROM sensor_readings r LEFT JOIN water_sources s ON s.id=r.source_id
       WHERE ($1::integer IS NULL OR r.source_id=$1)
       ORDER BY r.recorded_at DESC NULLS LAST, r.id DESC LIMIT $2 OFFSET $3`,
      [sourceId, limit, offset]
    );
    const total = Number(count.rows[0].count);
    res.json({ success: true, data: result.rows, pagination: { page, limit, totalRecords: total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
};

export const createReading = async (req, res, next) => {
  try {
    const { source_id, ph, tds, turbidity, water_level, recorded_at } = req.body;
    if (!source_id || [ph, tds, turbidity, water_level].every((v) => v === undefined || v === null || v === "")) {
      return res.status(400).json({ success: false, message: "A source and at least one parameter are required" });
    }
    const source = await pool.query("SELECT id FROM water_sources WHERE id=$1", [source_id]);
    if (!source.rows.length) return res.status(404).json({ success: false, message: "Water source not found" });
    const result = await pool.query(
      `INSERT INTO sensor_readings (source_id,ph,tds,turbidity,water_level,recorded_at)
       VALUES ($1,$2,$3,$4,$5,COALESCE($6::timestamp,now())) RETURNING *`,
      [source_id, ph ?? null, tds ?? null, turbidity ?? null, water_level ?? null, recorded_at || null]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) { next(error); }
};

export const updateReading = async (req, res, next) => {
  try {
    const { source_id, ph, tds, turbidity, water_level, recorded_at } = req.body;
    const result = await pool.query(
      `UPDATE sensor_readings SET source_id=$1,ph=$2,tds=$3,turbidity=$4,water_level=$5,
       recorded_at=COALESCE($6::timestamp,recorded_at) WHERE id=$7 RETURNING *`,
      [source_id, ph ?? null, tds ?? null, turbidity ?? null, water_level ?? null, recorded_at || null, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ success: false, message: "Reading not found" });
    res.json({ success: true, data: result.rows[0] });
  } catch (error) { next(error); }
};

export const dashboardStats = async (req, res, next) => {
  try {
    const role = req.user.role;
    const canSeeSources = role !== "REVIEWER";
    const canSeeAlerts = role !== "VIEWER";
    const [sources, readings, analyses, statuses, alerts] = await Promise.all([
      canSeeSources ? pool.query("SELECT COUNT(*) FROM water_sources") : null,
      canSeeSources ? pool.query("SELECT COUNT(*) FROM sensor_readings") : null,
      pool.query("SELECT COUNT(*) FROM analysis_results"),
      pool.query(`SELECT overall_status, COUNT(*) FROM analysis_results GROUP BY overall_status`),
      canSeeAlerts ? pool.query(`SELECT status, COUNT(*) FROM alerts GROUP BY status`) : null,
    ]);
    const statusMap = Object.fromEntries(statuses.rows.map((row) => [row.overall_status, Number(row.count)]));
    const alertMap = Object.fromEntries((alerts?.rows || []).map((row) => [row.status, Number(row.count)]));
    const recent = await pool.query(
      `SELECT a.*, s.name AS source_name FROM analysis_results a
       LEFT JOIN water_sources s ON s.id=a.source_id ORDER BY a.analyzed_at DESC LIMIT 6`
    );
    res.json({
      success: true,
      data: {
        ...(canSeeSources ? {
          total_sources: Number(sources.rows[0].count),
          total_readings: Number(readings.rows[0].count),
        } : {}),
        total_analyses: Number(analyses.rows[0].count),
        normal: statusMap.WITHIN_CONFIGURED_RANGE || 0,
        warning: statusMap.WARNING || 0,
        critical: statusMap.CRITICAL || 0,
        unknown: statusMap.UNKNOWN || 0,
        ...(canSeeAlerts ? {
          open_alerts: (alertMap.OPEN || 0) + (alertMap.IN_PROGRESS || 0) + (alertMap.ACKNOWLEDGED || 0),
        } : {}),
        recent_analyses: recent.rows,
      },
    });
  } catch (error) { next(error); }
};

export const reportsExport = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT r.id,r.source_id,s.name AS source_name,r.ph,r.tds,r.turbidity,r.water_level,r.recorded_at
       FROM sensor_readings r LEFT JOIN water_sources s ON s.id=r.source_id
       ORDER BY r.recorded_at DESC LIMIT 10000`
    );
    const escape = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
    const header = ["id","source_id","source_name","ph","tds","turbidity","water_level","recorded_at"];
    const csv = [header.join(","), ...result.rows.map((row) => header.map((key) => escape(row[key])).join(","))].join("\n");
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", 'attachment; filename="jalaraksha-readings.csv"');
    res.send(csv);
  } catch (error) { next(error); }
};

export const listAlerts = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT al.*, s.name AS source_name
       FROM alerts al LEFT JOIN water_sources s ON s.id=al.source_id
       ORDER BY al.created_at DESC LIMIT 500`
    );
    res.json({ success: true, data: result.rows });
  } catch (error) { next(error); }
};

export const updateAlert = async (req, res, next) => {
  try {
    const allowed = ["OPEN","ACKNOWLEDGED","IN_PROGRESS","RESOLVED","CLOSED"];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ success: false, message: "Invalid alert status" });
    const result = await pool.query(
      `UPDATE alerts SET status=$1, acknowledged_by=CASE WHEN $1='ACKNOWLEDGED' THEN $2 ELSE acknowledged_by END,
       acknowledged_at=CASE WHEN $1='ACKNOWLEDGED' THEN NOW() ELSE acknowledged_at END,
       resolved_at=CASE WHEN $1 IN ('RESOLVED','CLOSED') THEN NOW() ELSE resolved_at END, updated_at=NOW()
       WHERE id=$3 RETURNING *`,
      [req.body.status, req.user.id, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ success: false, message: "Alert not found" });
    res.json({ success: true, data: result.rows[0] });
  } catch (error) { next(error); }
};

export const createInspectionNote = async (req, res, next) => {
  try {
    if (!req.body.note?.trim()) return res.status(400).json({ success: false, message: "Inspection note is required" });
    const result = await pool.query(
      `INSERT INTO inspection_notes (alert_id,user_id,note) VALUES ($1,$2,$3) RETURNING *`,
      [req.params.id, req.user.id, req.body.note.trim()]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) { next(error); }
};

export const createCorrectiveAction = async (req, res, next) => {
  try {
    if (!req.body.action?.trim()) return res.status(400).json({ success: false, message: "Corrective action is required" });
    const result = await pool.query(
      `INSERT INTO corrective_actions (alert_id,user_id,action,status) VALUES ($1,$2,$3,$4) RETURNING *`,
      [req.params.id, req.user.id, req.body.action.trim(), req.body.status || "OPEN"]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) { next(error); }
};

export const updateCorrectiveAction = async (req, res, next) => {
  try {
    const allowed = ["OPEN","IN_PROGRESS","COMPLETED","CANCELLED"];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ success: false, message: "Invalid action status" });
    const result = await pool.query(
      `UPDATE corrective_actions SET status=$1,completed_at=CASE WHEN $1='COMPLETED' THEN NOW() ELSE completed_at END WHERE id=$2 RETURNING *`,
      [req.body.status, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ success: false, message: "Corrective action not found" });
    res.json({ success: true, data: result.rows[0] });
  } catch (error) { next(error); }
};
