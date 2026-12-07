import { useEffect, useState } from "react";
import { api } from "../services/api";
export default function Alerts() {
  const [rows,setRows]=useState([]); const [error,setError]=useState("");
  const load=()=>api("/alerts").then(r=>setRows(r.data)).catch(e=>setError(e.message));
useEffect(() => {
  load();
}, []);
  const update=async(row,status)=>{try{await api(`/alerts/${row.id}`,{method:"PATCH",body:JSON.stringify({status})});load()}catch(e){setError(e.message)}};
  return <div><section className="page-heading"><div><span className="eyebrow">Issue management</span><h1>Alerts & issues</h1><p>Review and update water quality alerts.</p></div></section>{error&&<div className="analysis-error">{error}</div>}<section className="panel table-panel">{rows.length?<div className="table-scroll"><table><thead><tr><th>ID</th><th>Source</th><th>Severity</th><th>Status</th><th>Title</th><th>Action</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>#{r.id}</td><td>{r.source_name||r.source_id}</td><td><span className={`status-badge ${r.severity?.toLowerCase()}`}>{r.severity}</span></td><td>{r.status}</td><td>{r.title}</td><td><select value={r.status} onChange={e=>update(r,e.target.value)}><option>OPEN</option><option>ACKNOWLEDGED</option><option>IN_PROGRESS</option><option>RESOLVED</option><option>CLOSED</option></select></td></tr>)}</tbody></table></div>:<div className="empty-state compact"><h3>No alerts found</h3><p>Active alerts will appear after analysis detects an issue and the migration is applied.</p></div>}</section></div>;
}
