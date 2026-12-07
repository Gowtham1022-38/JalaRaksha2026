const stats = [
  { label: "Total Sources", value: "128", note: "Registered water sources", icon: "Ã¢Å’â€“", color: "blue" },
  { label: "Total Readings", value: "1,284", note: "Recorded measurements", icon: "Ã¢â€“Â¤", color: "purple" },
  { label: "Within Range", value: "86", note: "Configured range", icon: "Ã¢Å“â€œ", color: "green" },
  { label: "Critical", value: "12", note: "Requires attention", icon: "!", color: "red" },
];

const analyses = [
  { id: "JR-1024", source: "Village Water Point A", parameter: "pH, TDS, Turbidity", value: "7.2 pH", status: "Normal", date: "05 Dec 2026" },
  { id: "JR-1023", source: "Community Tank B", parameter: "pH, TDS, Turbidity", value: "8.7 pH", status: "Warning", date: "05 Dec 2026" },
  { id: "JR-1022", source: "Public Borewell C", parameter: "pH, TDS, Turbidity", value: "9.5 pH", status: "Critical", date: "04 Dec 2026" },
  { id: "JR-1021", source: "Village Tank D", parameter: "pH, TDS, Turbidity", value: "7.1 pH", status: "Normal", date: "04 Dec 2026" },
];

function Dashboard({ navigate }) {
  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">Ã°Å¸â€™Â§</div>
          <div>
            <h2>JalaRaksha</h2>
            <span>WATER INTELLIGENCE</span>
          </div>
        </div>

        <div className="menu-label">MAIN MENU</div>
        <nav className="menu">
          <a className="menu-item active" href="/"><span>Ã¢â€“Â¦</span> Overview</a>
          <a className="menu-item" href="#sources"><span>Ã¢â€”â€°</span> Water Sources</a>
          <a className="menu-item" href="#readings"><span>Ã¢â€“Â¤</span> Readings</a>
          <a className="menu-item" href="/analysis"
          onClick={(event) => {
            event.preventDefault();
            navigate("/analysis");
            }} ><span>Ã¢Å’Â</span> Water Analysis</a>
          <a className="menu-item" href="/history"
            onClick={(event) => {
            event.preventDefault();
            navigate("/history");
          }} ><span>Ã¢â€”Â·</span> Analysis History</a>
          <a className="menu-item" href="#alerts"><span>Ã¢â„¢Â§</span> Alerts & Issues</a>
          <a className="menu-item" href="#reports"><span>Ã¢â€“Â¥</span> Reports</a>
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">?</div>
            <strong>Need assistance?</strong>
            <p>Contact your system administrator.</p>
          </div>
          <div className="sidebar-version">JalaRaksha2026 Ã‚Â· v1.0</div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> Overview</div>
          <div className="top-actions">
            <button className="icon-button" aria-label="Notifications">Ã¢â„¢Â§</button>
            <div className="profile">
              <div className="avatar">AD</div>
              <div className="profile-info">
                <strong>Admin User</strong>
                <span>Administrator</span>
              </div>
              <span className="profile-arrow">Ã¢Å’â€ž</span>
            </div>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow">WATER MONITORING SYSTEM</div>
              <h1>Good day, Administrator Ã°Å¸â€˜â€¹</h1>
              <p>Here is what's happening with your water quality monitoring system.</p>
            </div>
            <button className="date-button">Ã¢â€“Â¦ &nbsp; 05 December 2026</button>
          </section>

          <section className="stats-grid">
            {stats.map((item) => (
              <div className="stat-card" key={item.label}>
                <div className="stat-top">
                  <span>{item.label}</span>
                  <div className={`stat-icon ${item.color}`}>{item.icon}</div>
                </div>
                <h2>{item.value}</h2>
                <p>{item.note}</p>
              </div>
            ))}
          </section>

          <section className="middle-grid">
            <div className="panel trend-panel">
              <div className="panel-heading">
                <div>
                  <h3>Water Quality Overview</h3>
                  <p>Illustrative monitoring trend</p>
                </div>
                <select aria-label="Trend period" defaultValue="7 days">
                  <option>7 days</option>
                  <option>30 days</option>
                </select>
              </div>
              <div className="chart-legend">
                <span><i className="legend-dot teal"></i> Quality index</span>
                <span className="chart-note">Demo data</span>
              </div>
              <div className="chart">
                <div className="chart-y-labels">
                  <span>100</span><span>75</span><span>50</span><span>25</span><span>0</span>
                </div>
                <div className="chart-main">
                  <div className="chart-gridlines"><i></i><i></i><i></i><i></i><i></i></div>
                  <svg viewBox="0 0 600 190" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0D9488" stopOpacity=".22"/>
                        <stop offset="100%" stopColor="#0D9488" stopOpacity="0"/>
                      </linearGradient>
                    </defs>
                    <path d="M0 105 L100 78 L200 91 L300 48 L400 68 L500 31 L600 45 L600 190 L0 190 Z" fill="url(#areaFill)"/>
                    <path d="M0 105 L100 78 L200 91 L300 48 L400 68 L500 31 L600 45" fill="none" stroke="#0D9488" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                    {[0,100,200,300,400,500,600].map((x, i) => (
                      <circle key={x} cx={x} cy={[105,78,91,48,68,31,45][i]} r="4" fill="#FFFFFF" stroke="#0D9488" strokeWidth="3"/>
                    ))}
                  </svg>
                  <div className="chart-x-labels">
                    <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="panel status-panel">
              <div className="panel-heading">
                <div>
                  <h3>Analysis Distribution</h3>
                  <p>Illustrative status summary</p>
                </div>
              </div>
              <div className="donut-wrap">
                <div className="donut">
                  <div className="donut-center"><strong>128</strong><span>Analyses</span></div>
                </div>
              </div>
              <div className="status-legend">
                <div><i className="legend-dot green-dot"></i> Within range <strong>86</strong></div>
                <div><i className="legend-dot yellow-dot"></i> Warning <strong>24</strong></div>
                <div><i className="legend-dot red-dot"></i> Critical <strong>12</strong></div>
                <div><i className="legend-dot gray-dot"></i> Unknown <strong>6</strong></div>
              </div>
            </div>
          </section>

          <section className="panel table-panel">
            <div className="panel-heading">
              <div>
                <h3>Recent Water Analysis</h3>
                <p>Latest water quality analysis records</p>
              </div>
              <button className="view-all"
                  onClick={() => navigate("/history")} > View history Ã¢â€ â€™ </button>
            </div>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>ANALYSIS ID</th>
                    <th>WATER SOURCE</th>
                    <th>PARAMETERS</th>
                    <th>READING</th>
                    <th>STATUS</th>
                    <th>DATE</th>
                  </tr>
                </thead>
                <tbody>
                  {analyses.map((item) => (
                    <tr key={item.id}>
                      <td className="record-id">{item.id}</td>
                      <td className="source-name">{item.source}</td>
                      <td>{item.parameter}</td>
                      <td>{item.value}</td>
                      <td><span className={`status-badge ${item.status.toLowerCase()}`}>{item.status}</span></td>
                      <td>{item.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="table-footer">Showing illustrative sample records</div>
          </section>

          <footer className="footer">
            <span>Ã‚Â© 2026 JalaRaksha2026. All rights reserved.</span>
            <span>Water quality monitoring & management</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
