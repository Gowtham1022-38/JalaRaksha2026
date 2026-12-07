import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { api } from "../services/api";

export default function SensorReadings() {
  const [rows,setRows]=useState([]); const [sources,setSources]=useState([]); const [error,setError]=useState(""); const [show,setShow]=useState(false);
  const [form,setForm]=useState({source_id:"",ph:"",tds:"",turbidity:"",water_level:"",recorded_at:""});
  const load=()=>Promise.all([api("/readings?limit=100"),api("/sources?limit=100")]).then(([r,s])=>{setRows(r.data);setSources(s.data)}).catch(e=>setError(e.message));
  useEffect(() => {
  load();
}, []);
  const create=async(e)=>{e.preventDefault();setError("");try{await api("/readings",{method:"POST",body:JSON.stringify({...form,source_id:Number(form.source_id),ph:form.ph||null,tds:form.tds||null,turbidity:form.turbidity||null,water_level:form.water_level||null})});setShow(false);setForm({source_id:"",ph:"",tds:"",turbidity:"",water_level:"",recorded_at:""});load()}catch(e){setError(e.message)}};
  return <div>
    <section className="page-heading"><div><span className="eyebrow">Field measurements</span><h1>Sensor readings</h1><p>Database-backed samples and measurements.</p></div><button className="primary-button" onClick={()=>setShow(true)}><Plus/> Record reading</button></section>
    {error&&<div className="analysis-error">{error}</div>}
    <section className="panel table-panel">{rows.length?<div className="table-scroll"><table><thead><tr><th>ID</th><th>Source</th><th>pH</th><th>TDS</th><th>Turbidity</th><th>Water level</th><th>Recorded</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>#{r.id}</td><td>{r.source_name||r.source_id}</td><td>{r.ph??"—"}</td><td>{r.tds??"—"}</td><td>{r.turbidity??"—"}</td><td>{r.water_level??"—"}</td><td>{r.recorded_at?new Date(r.recorded_at).toLocaleString(): "—"}</td></tr>)}</tbody></table></div>:<div className="empty-state compact"><h3>No sensor readings</h3><p>Record the first measurement.</p></div>}</section>
    {show&&<div className="modal-backdrop" onMouseDown={()=>setShow(false)}><form className="modal-card" onSubmit={create} onMouseDown={e=>e.stopPropagation()}><h2>Record sensor reading</h2><div className="form-grid"><label>Source<select value={form.source_id} onChange={e=>setForm({...form,source_id:e.target.value})} required><option value="">Select source</option>{sources.map(s=><option value={s.id} key={s.id}>{s.name}</option>)}</select></label><label>pH<input type="number" step="any" value={form.ph} onChange={e=>setForm({...form,ph:e.target.value})}/></label><label>TDS (mg/L)<input type="number" step="any" value={form.tds} onChange={e=>setForm({...form,tds:e.target.value})}/></label><label>Turbidity (NTU)<input type="number" step="any" value={form.turbidity} onChange={e=>setForm({...form,turbidity:e.target.value})}/></label><label>Water level<input type="number" step="any" value={form.water_level} onChange={e=>setForm({...form,water_level:e.target.value})}/></label><label>Recorded at<input type="datetime-local" value={form.recorded_at} onChange={e=>setForm({...form,recorded_at:e.target.value})}/></label></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setShow(false)}>Cancel</button><button className="primary-button">Save reading</button></div></form></div>}
  </div>;
}
