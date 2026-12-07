import { useEffect, useState } from "react";
import { api } from "../services/api";

export default function UserManagement() {
  const [rows,setRows]=useState([]); const [error,setError]=useState("");
  const [form,setForm]=useState({name:"",email:"",password:"",role:"VIEWER"}); const [show,setShow]=useState(false);
  const load=()=>api("/users").then(r=>setRows(r.users)).catch(e=>setError(e.message));
  useEffect(() => {
  load();
}, []);
  const create=async(e)=>{e.preventDefault();setError("");try{await api("/users",{method:"POST",body:JSON.stringify(form)});setShow(false);setForm({name:"",email:"",password:"",role:"VIEWER"});load()}catch(e){setError(e.message)}};
  return <div><section className="page-heading"><div><span className="eyebrow">Access management</span><h1>User management</h1><p>Manage accounts and role-based access.</p></div><button className="primary-button" onClick={()=>setShow(true)}>Add user</button></section>{error&&<div className="analysis-error">{error}</div>}<section className="panel table-panel">{rows.length?<div className="table-scroll"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>{r.name}</td><td>{r.email}</td><td>{r.role}</td><td>{r.is_active?"Active":"Inactive"}</td></tr>)}</tbody></table></div>:<div className="empty-state compact"><h3>No users available</h3><p>Apply the database migration and create the initial admin account.</p></div>}</section>{show&&<div className="modal-backdrop" onMouseDown={()=>setShow(false)}><form className="modal-card" onSubmit={create} onMouseDown={e=>e.stopPropagation()}><h2>Add user</h2><div className="form-grid"><label>Name<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/></label><label>Email<input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/></label><label>Password<input type="password" minLength={8} value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required/></label><label>Role<select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}><option>VIEWER</option><option>OPERATOR</option><option>REVIEWER</option><option>ADMIN</option></select></label></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setShow(false)}>Cancel</button><button className="primary-button">Create user</button></div></form></div>}</div>;
}
