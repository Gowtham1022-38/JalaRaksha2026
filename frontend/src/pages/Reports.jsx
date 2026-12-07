import { Download, FileText } from "lucide-react";
import { getToken } from "../services/api";

export default function Reports() {
  const download=()=>window.open(`http://localhost:5000/api/reports/export?token=${encodeURIComponent(getToken())}`,"_blank");
  return <div><section className="page-heading"><div><span className="eyebrow">Data exports</span><h1>Reports</h1><p>Export live water monitoring records.</p></div></section><section className="report-grid"><article className="panel report-card"><div className="report-icon"><FileText/></div><div><h3>Sensor readings report</h3><p>CSV export of the latest 10,000 readings.</p></div><button className="primary-button" onClick={download}><Download/> Download CSV</button></article></section></div>;
}
