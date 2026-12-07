import { useEffect, useState } from "react";
import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";

export default function UserManagement() {
  const { t } = useLanguage();
  const [rows,setRows]=useState([]); const [error,setError]=useState(""); const [message,setMessage]=useState("");
  const [form,setForm]=useState({name:"",email:"",password:"",role:"VIEWER"}); const [show,setShow]=useState(false);
  const load=()=>api("/users").then(r=>setRows(r.users)).catch(e=>setError(e.message));
  useEffect(() => {
  load();
}, []);
  const create=async(e)=>{e.preventDefault();setError("");setMessage("");try{await api("/users",{method:"POST",body:JSON.stringify(form)});setShow(false);setForm({name:"",email:"",password:"",role:"VIEWER"});setMessage(t("common.created"));load()}catch(e){setError(e.message)}};
  return <div><section className="page-heading"><div><span className="eyebrow">{t("users.eyebrow")}</span><h1>{t("users.title")}</h1><p>{t("users.description")}</p></div><button className="primary-button" onClick={()=>setShow(true)}>{t("users.add")}</button></section>{error&&<div className="analysis-error" role="alert">{error}</div>}{message&&<div className="success-message" role="status">{message}</div>}<section className="panel table-panel">{rows.length?<div className="table-scroll"><table><thead><tr><th>{t("sources.name")}</th><th>{t("login.email")}</th><th>{t("users.role")}</th><th>{t("users.status")}</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>{r.name}</td><td>{r.email}</td><td>{t(`role.${r.role}`)}</td><td>{r.is_active?t("users.active"):t("users.inactive")}</td></tr>)}</tbody></table></div>:<div className="empty-state compact"><h3>{t("users.empty")}</h3><p>{t("users.emptyDescription")}</p></div>}</section>{show&&<div className="modal-backdrop" onMouseDown={()=>setShow(false)}><form className="modal-card" onSubmit={create} onMouseDown={e=>e.stopPropagation()}><h2>{t("users.addTitle")}</h2><div className="form-grid"><label>{t("sources.name")}<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/></label><label>{t("login.email")}<input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/></label><label>{t("login.password")}<input type="password" minLength={8} value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required/></label><label>{t("users.role")}<select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}><option value="VIEWER">{t("role.VIEWER")}</option><option value="OPERATOR">{t("role.OPERATOR")}</option><option value="REVIEWER">{t("role.REVIEWER")}</option><option value="ADMIN">{t("role.ADMIN")}</option></select></label></div><div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setShow(false)}>{t("common.cancel")}</button><button className="primary-button">{t("users.create")}</button></div></form></div>}</div>;
}
