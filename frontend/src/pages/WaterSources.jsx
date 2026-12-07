import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import { api } from "../services/api";
export default function WaterSources() {
  const [rows, setRows] = useState([]); const [search, setSearch] = useState(""); const [error, setError] = useState("");
  const [form, setForm] = useState({ name:"", type:"", location:"", latitude:"", longitude:"" }); const [show, setShow] = useState(false);
  const load = () => api(`/sources?search=${encodeURIComponent(search)}&limit=100`).then((r)=>setRows(r.data)).catch((e)=>setError(e.message));
useEffect(() => {
  load();
}, [search]);
  const create = async (e) => {
    e.preventDefault(); setError("");
    try { await api("/sources",{method:"POST",body:JSON.stringify({...form,latitude:form.latitude||null,longitude:form.longitude||null})}); setShow(false); setForm({name:"",type:"",location:"",latitude:"",longitude:""}); load(); } catch(e){setError(e.message);}
  };
  return <div>
    <section className="page-heading"><div><span className="eyebrow">Asset management</span><h1>Water sources</h1><p>Register and monitor monitored locations.</p></div><button className="primary-button" onClick={()=>setShow(true)}><Plus/> Add source</button></section>
    {error && <div className="analysis-error">{error}</div>}
    <section className="panel table-panel"><div className="panel-heading"><div className="search-box"><Search/><input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search sources"/></div></div>
      {rows.length ? <div className="table-scroll"><table><thead><tr><th>Name</th><th>Type</th><th>Location</th><th>Readings</th><th>Created</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>{r.name}</td><td>{r.type||"â€”"}</td><td>{r.location||"â€”"}</td><td>{r.reading_count}</td><td>{r.created_at?new Date(r.created_at).toLocaleDateString(): "â€”"}</td></tr>)}</tbody></table></div> : <div className="empty-state compact"><h3>No water sources found</h3><p>Add a source to begin recording readings.</p></div>}
    </section>
    {show && <div className="modal-backdrop" onMouseDown={()=>setShow(false)}><form className="modal-card" onSubmit={create} onMouseDown={(e)=>e.stopPropagation()}><h2>Add water source</h2><div className="form-grid"><label>Name<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/></label><label>Type<input value={form.type} onChange={e=>setForm({...form,type:e.target.value})}/></label><label>Location<input value={form.location} onChange={e=>setForm({...form,location:e.target.value})}/></label><label>Latitude<input type="number" step="any" value={form.latitude} onChange={e=>setForm({...form,latitude:e.target.value})}/></label><label>Longitude<input type="number" step="any" value={form.longitude} onChange={e=>setForm({...form,longitude:e.target.value})}/></label></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setShow(false)}>Cancel</button><button className="primary-button">Create source</button></div></form></div>}
  </div>;
}
