import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  AlertTriangle,
  Archive,
  BarChart3,
  Bell,
  Check,
  ChevronDown,
  ClipboardCheck,
  Clock3,
  Code2,
  Copy,
  Database,
  Download,
  FileSearch,
  FileText,
  Gauge,
  HelpCircle,
  Home,
  Layers3,
  Lock,
  Menu,
  Play,
  Plus,
  Search,
  Server,
  Settings,
  ShieldCheck,
  TerminalSquare,
  Upload,
  UserRound,
  Users,
  X
} from "lucide-react";
import "./styles.css";

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: Home, roles: ["Developer", "Admin"] },
  { id: "sessions", label: "RCA Sessions", icon: FileSearch, roles: ["Developer", "Admin"] },
  { id: "new", label: "New RCA", icon: Plus, roles: ["Developer"] },
  { id: "reports", label: "Reports", icon: FileText, roles: ["Developer", "Admin"] },
  { id: "memory", label: "Incident Memory", icon: Database, roles: ["Developer", "Admin"] },
  { id: "analytics", label: "Analytics", icon: BarChart3, roles: ["Admin"] },
  { id: "admin", label: "Admin", icon: ShieldCheck, roles: ["Admin"] },
  { id: "settings", label: "Settings", icon: Settings, roles: ["Developer", "Admin"] }
];

const seedSessions = [
  {
    id: "RCA-2048",
    title: "CrashLoopBackOff after env rollout",
    environment: "Kubernetes",
    service: "api-gateway",
    status: "Completed",
    parser: "Parsed",
    confidence: 86,
    layer: "Configuration",
    updated: "12 Jun 2026, 14:20",
    owner: "Qarib Iqbal"
  },
  {
    id: "RCA-2047",
    title: "OOMKilled worker during batch queue",
    environment: "Kubernetes",
    service: "rca-worker",
    status: "Analysing",
    parser: "Partial",
    confidence: 64,
    layer: "Resources",
    updated: "12 Jun 2026, 13:45",
    owner: "Shahmeer Imran"
  },
  {
    id: "RCA-2043",
    title: "502 Bad Gateway from frontend route",
    environment: "Docker",
    service: "frontend",
    status: "Unsafe",
    parser: "Parsed",
    confidence: 72,
    layer: "Networking",
    updated: "11 Jun 2026, 18:05",
    owner: "Malik Zain"
  },
  {
    id: "RCA-2039",
    title: "Connection refused from FastAPI to PostgreSQL",
    environment: "Docker Compose",
    service: "backend",
    status: "Failed",
    parser: "Failed",
    confidence: 41,
    layer: "Database",
    updated: "10 Jun 2026, 09:15",
    owner: "Abdullah Nadeem"
  },
  {
    id: "RCA-2036",
    title: "Missing environment variable in Terraform deployment",
    environment: "Cloud",
    service: "validator",
    status: "Draft",
    parser: "Pending",
    confidence: 0,
    layer: "IaC",
    updated: "09 Jun 2026, 16:40",
    owner: "Qarib Iqbal"
  }
];

const evidenceItems = [
  {
    severity: "High",
    source: "kubernetes-events.log:44",
    text: "Pod api-gateway restarted 7 times with CrashLoopBackOff after deployment environment update.",
    linkedConfig: "deployment.yaml: env.JWT_SECRET"
  },
  {
    severity: "High",
    source: "deployment.yaml:88",
    text: "Required env var JWT_SECRET is referenced by FastAPI settings but not mounted in the container.",
    linkedConfig: "secretRef missing"
  },
  {
    severity: "Medium",
    source: "backend.log:119",
    text: "Application exits during startup before binding port 8000, causing service readiness failure.",
    linkedConfig: "container port 8000"
  }
];

const similarIncidents = [
  { title: "Missing DB_PASSWORD in Compose service", score: "0.91", cause: "Environment variable omitted", fix: "Add env var and validate docker compose config" },
  { title: "CrashLoopBackOff from invalid secretRef", score: "0.87", cause: "Kubernetes secret key mismatch", fix: "Patch envFrom secret key and dry-run deployment" },
  { title: "502 after backend failed readiness", score: "0.82", cause: "Upstream container not ready", fix: "Correct readiness probe path" },
  { title: "Terraform variable missing in validator", score: "0.78", cause: "Unset IaC input variable", fix: "Add variable default and run terraform validate" },
  { title: "OOMKilled vector worker", score: "0.73", cause: "Low memory limit", fix: "Raise memory request and limit" }
];

const readiness = [
  { name: "PostgreSQL", status: "Ready", detail: "Connections healthy" },
  { name: "ChromaDB", status: "Ready", detail: "Vector search < 1s" },
  { name: "Docker", status: "Ready", detail: "compose config available" },
  { name: "kubectl", status: "Warning", detail: "dry-run uses local context" },
  { name: "Terraform", status: "Ready", detail: "validate command detected" }
];

const patchDiff = `--- deployment.yaml
+++ deployment.yaml
@@ -42,6 +42,10 @@ spec:
         env:
           - name: DATABASE_URL
             valueFrom:
               secretKeyRef:
                 name: rca-api-secret
                 key: database-url
+          - name: JWT_SECRET
+            valueFrom:
+              secretKeyRef:
+                name: rca-api-secret
+                key: jwt-secret`;

const validationOutput = `$ kubectl apply --dry-run=server -f deployment.yaml
deployment.apps/api-gateway configured (server dry run)
secretRef rca-api-secret.jwt-secret resolved
Result: validation passed. Patch can be marked Ready.`;

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRole] = useState("Developer");
  const [activeView, setActiveView] = useState("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sessions, setSessions] = useState(seedSessions);
  const [selectedSessionId, setSelectedSessionId] = useState(seedSessions[0].id);
  const [workflowStep, setWorkflowStep] = useState(3);
  const [patchStatus, setPatchStatus] = useState("Pending validation");
  const [feedback, setFeedback] = useState("Not submitted");
  const [form, setForm] = useState({ title: "", environmentType: "Kubernetes", affectedService: "" });
  const [formError, setFormError] = useState("");
  const [archiveNotice, setArchiveNotice] = useState("");
  const [loginForm, setLoginForm] = useState({ email: "developer@llmrca.local", password: "validated-fix" });
  const [loginError, setLoginError] = useState("");
  const [appNotice, setAppNotice] = useState("");
  const [exportPayload, setExportPayload] = useState(null);

  const selectedSession = sessions.find((session) => session.id === selectedSessionId) ?? sessions[0];
  const visibleNav = navItems.filter((item) => item.roles.includes(role));
  const metrics = useMemo(() => {
    const active = sessions.filter((session) => ["Draft", "Analysing"].includes(session.status)).length;
    return [
      { label: "Active sessions", value: active, delta: "+3 this week", icon: Activity, tone: "teal" },
      { label: "Validation pass rate", value: "73.4%", delta: "Docker/K8s/Terraform", icon: ClipboardCheck, tone: "green" },
      { label: "Avg RCA latency", value: "28s", delta: "5 MB log bundle", icon: Clock3, tone: "blue" },
      { label: "Unsafe fixes", value: sessions.filter((session) => session.status === "Unsafe").length, delta: "Needs manual review", icon: AlertTriangle, tone: "amber" }
    ];
  }, [sessions]);

  function handleCreateSession(event) {
    event.preventDefault();
    if (!form.affectedService.trim()) {
      setFormError("Affected service is required before an RCA session can be created.");
      return;
    }
    const nextSession = {
      id: `RCA-${2050 + sessions.length}`,
      title: form.title.trim() || `${form.environmentType} incident for ${form.affectedService}`,
      environment: form.environmentType,
      service: form.affectedService,
      status: "Draft",
      parser: "Pending",
      confidence: 0,
      layer: "Unconfirmed",
      updated: "12 Jun 2026, 15:10",
      owner: "Qarib Iqbal"
    };
    setSessions([nextSession, ...sessions]);
    setSelectedSessionId(nextSession.id);
    setWorkflowStep(1);
    setForm({ title: "", environmentType: "Kubernetes", affectedService: "" });
    setFormError("");
    setActiveView("new");
  }

  function runRca() {
    setWorkflowStep(5);
    setSessions((items) =>
      items.map((session) =>
        session.id === selectedSession.id
          ? { ...session, status: "Analysing", parser: "Parsed", confidence: 58, updated: "12 Jun 2026, 15:12" }
          : session
      )
    );
    window.setTimeout(() => {
      setWorkflowStep(6);
      setSessions((items) =>
        items.map((session) =>
          session.id === selectedSession.id
            ? { ...session, status: "Completed", confidence: 86, layer: "Configuration", updated: "12 Jun 2026, 15:13" }
            : session
        )
      );
    }, 700);
  }

  function validatePatch() {
    setPatchStatus("Ready");
  }

  function showAppNotice(message) {
    setAppNotice(message);
    window.clearTimeout(showAppNotice.timer);
    showAppNotice.timer = window.setTimeout(() => setAppNotice(""), 2600);
  }

  function archiveIncident(title) {
    setArchiveNotice(`${title} archived and action logged.`);
  }

  function exportReport() {
    const payload = {
      exportedAt: new Date().toISOString(),
      product: "LLM-Driven RCA",
      session: selectedSession,
      report: {
        summary: "CrashLoopBackOff traced to missing JWT_SECRET secretRef in Kubernetes deployment.",
        evidence: evidenceItems,
        similarIncidents,
        patchStatus,
        patchDiff,
        validationOutput: patchStatus === "Ready" ? validationOutput : "Patch remains pending validation."
      }
    };
    setExportPayload(payload);
    showAppNotice(`${selectedSession.id} export is ready for review.`);
  }

  function downloadExportReport() {
    if (!exportPayload) return;
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${exportPayload.session.id.toLowerCase()}-rca-report.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showAppNotice(`Downloaded ${exportPayload.session.id} RCA report.`);
  }

  async function copyExportReport() {
    if (!exportPayload) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(exportPayload, null, 2));
      showAppNotice(`Copied ${exportPayload.session.id} report JSON.`);
    } catch {
      showAppNotice("Clipboard copy is unavailable in this browser.");
    }
  }

  function handleLogin(event) {
    event.preventDefault();
    if (!loginForm.email.trim() || !loginForm.password.trim()) {
      setLoginError("Email and password are required to enter the RCA workspace.");
      return;
    }
    setLoginError("");
    setIsAuthenticated(true);
  }

  if (!isAuthenticated) {
    return (
      <LoginScreen
        loginForm={loginForm}
        setLoginForm={setLoginForm}
        loginError={loginError}
        handleLogin={handleLogin}
        setRole={setRole}
      />
    );
  }

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        items={visibleNav}
        onNavigate={(id) => {
          setActiveView(id);
          setMobileNavOpen(false);
        }}
        mobileOpen={mobileNavOpen}
      />
      <div className="app-main">
        <Topbar
          role={role}
          sessions={sessions}
          setRole={(value) => {
            setRole(value);
            if (value === "Developer" && ["admin", "analytics"].includes(activeView)) {
              setActiveView("dashboard");
            }
          }}
          setActiveView={setActiveView}
          setSelectedSessionId={setSelectedSessionId}
          onMenu={() => setMobileNavOpen(true)}
          onLogout={() => {
            setIsAuthenticated(false);
            showAppNotice("");
          }}
          onNotice={showAppNotice}
        />
        <main className="content-area">
          {appNotice && <div className="app-toast" role="status"><Check size={17} />{appNotice}</div>}
          {activeView === "dashboard" && (
            <DashboardView
              metrics={metrics}
              sessions={sessions}
              selectedSession={selectedSession}
              setSelectedSessionId={setSelectedSessionId}
              setActiveView={setActiveView}
              workflowStep={workflowStep}
              runRca={runRca}
              patchStatus={patchStatus}
              validatePatch={validatePatch}
              feedback={feedback}
              setFeedback={setFeedback}
              exportReport={exportReport}
            />
          )}
          {activeView === "sessions" && (
            <SessionsView sessions={sessions} setSelectedSessionId={setSelectedSessionId} setActiveView={setActiveView} />
          )}
          {activeView === "new" && (
            <NewRcaView
              form={form}
              setForm={setForm}
              formError={formError}
              handleCreateSession={handleCreateSession}
              workflowStep={workflowStep}
              setWorkflowStep={setWorkflowStep}
              runRca={runRca}
            />
          )}
          {activeView === "reports" && (
            <ReportsView selectedSession={selectedSession} patchStatus={patchStatus} validatePatch={validatePatch} feedback={feedback} setFeedback={setFeedback} />
          )}
          {activeView === "memory" && <MemoryView />}
          {activeView === "analytics" && <AnalyticsView />}
          {activeView === "admin" && <AdminView archiveNotice={archiveNotice} archiveIncident={archiveIncident} />}
          {activeView === "settings" && <SettingsView role={role} />}
        </main>
      </div>
      {exportPayload && (
        <ExportDialog
          payload={exportPayload}
          onClose={() => setExportPayload(null)}
          onCopy={copyExportReport}
          onDownload={downloadExportReport}
        />
      )}
      {mobileNavOpen && <button className="scrim" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} />}
    </div>
  );
}

function ExportDialog({ payload, onClose, onCopy, onDownload }) {
  return (
    <div className="modal-layer" role="dialog" aria-modal="true" aria-labelledby="export-title">
      <section className="export-dialog">
        <div className="modal-header">
          <div>
            <h2 id="export-title">Export RCA report</h2>
            <p>{payload.session.id} · {payload.session.title}</p>
          </div>
          <button className="icon-button" aria-label="Close export dialog" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="export-summary">
          <Detail label="Status" value={payload.session.status} />
          <Detail label="Patch safety" value={payload.report.patchStatus} />
          <Detail label="Evidence items" value={String(payload.report.evidence.length)} />
          <Detail label="Similar incidents" value={String(payload.report.similarIncidents.length)} />
        </div>
        <pre className="export-preview">{JSON.stringify(payload, null, 2)}</pre>
        <div className="button-row">
          <button className="button secondary" onClick={onCopy}><Copy size={16} />Copy JSON</button>
          <button className="button primary" onClick={onDownload}><Download size={16} />Download JSON</button>
          <button className="button secondary" onClick={onClose}>Close</button>
        </div>
      </section>
    </div>
  );
}

function LoginScreen({ loginForm, setLoginForm, loginError, handleLogin, setRole }) {
  return (
    <main className="login-screen">
      <section className="shader-hero" aria-label="LLM RCA login introduction">
        <div className="shader-layer shader-layer-one" />
        <div className="shader-layer shader-layer-two" />
        <div className="shader-grid" />
        <div className="signal-orbit orbit-one" />
        <div className="signal-orbit orbit-two" />
        <div className="hero-content">
          <div className="brand login-brand">
            <div className="brand-mark"><TerminalSquare size={19} /></div>
            <div>
              <strong>LLM RCA</strong>
              <span>Validated root cause analysis</span>
            </div>
          </div>
          <div className="hero-copy">
            <p className="hero-kicker"><ShieldCheck size={16} /> Evidence-first troubleshooting</p>
            <h1>Diagnose deployment failures before the fix reaches production.</h1>
            <p>
              Upload Docker, Kubernetes, CI/CD or cloud artefacts, build an evidence package,
              rank root causes and release only validation-ready remediation patches.
            </p>
          </div>
          <div className="hero-metrics" aria-label="Prototype RCA status metrics">
            <div><strong>73.4%</strong><span>Validation pass rate</span></div>
            <div><strong>28s</strong><span>Average RCA latency</span></div>
            <div><strong>Top-5</strong><span>Similar incident recall</span></div>
          </div>
          <div className="hero-console" aria-label="RCA validation preview">
            <span>$ kubectl apply --dry-run=server -f deployment.yaml</span>
            <span>secretRef rca-api-secret.jwt-secret resolved</span>
            <strong>Result: validation passed. Patch can be marked Ready.</strong>
          </div>
        </div>
      </section>
      <section className="login-panel" aria-label="Sign in">
        <div className="login-card">
          <div className="login-card-header">
            <StatusBadge value="JWT protected prototype" tone="neutral" icon={Lock} />
            <h2>Sign in to RCA workspace</h2>
            <p>Use the seeded demo account or enter any email and password to explore the local UI prototype.</p>
          </div>
          <form className="login-form" onSubmit={handleLogin}>
            <label className="field">
              <span>Email</span>
              <input
                type="email"
                value={loginForm.email}
                onChange={(event) => setLoginForm({ ...loginForm, email: event.target.value })}
                placeholder="developer@llmrca.local"
              />
            </label>
            <label className="field">
              <span>Password</span>
              <input
                type="password"
                value={loginForm.password}
                onChange={(event) => setLoginForm({ ...loginForm, password: event.target.value })}
                placeholder="Enter password"
              />
            </label>
            {loginError && <div className="notice error"><AlertTriangle size={17} />{loginError}</div>}
            <label className="field">
              <span>Role for demo session</span>
              <select onChange={(event) => setRole(event.target.value)} defaultValue="Developer">
                <option>Developer</option>
                <option>Admin</option>
              </select>
            </label>
            <button className="button primary full" type="submit"><ShieldCheck size={16} />Enter workspace</button>
          </form>
          <div className="login-support">
            <Detail label="Protected surfaces" value="Reports, validation output, incident memory, admin analytics" />
            <Detail label="Safety model" value="Generated fixes stay pending until validator output passes" />
          </div>
        </div>
      </section>
    </main>
  );
}

function Sidebar({ items, activeView, onNavigate, mobileOpen }) {
  return (
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <div className="brand">
        <div className="brand-mark"><TerminalSquare size={19} /></div>
        <div>
          <strong>LLM RCA</strong>
          <span>Validated root cause analysis</span>
        </div>
      </div>
      <nav className="nav-list" aria-label="Primary">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button key={item.id} className={`nav-item ${activeView === item.id ? "active" : ""}`} onClick={() => onNavigate(item.id)}>
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
      <div className="sidebar-footer">
        <StatusBadge value="JWT protected" tone="neutral" icon={Lock} />
        <p>Prototype uses local state only. Backend APIs remain a future integration.</p>
      </div>
    </aside>
  );
}

function Topbar({ role, sessions, setRole, setActiveView, setSelectedSessionId, onMenu, onLogout, onNotice }) {
  const [openMenu, setOpenMenu] = useState("");
  const [query, setQuery] = useState("");
  const searchResults = sessions.filter((session) => {
    const haystack = `${session.title} ${session.environment} ${session.service} ${session.status}`.toLowerCase();
    return query.trim() && haystack.includes(query.trim().toLowerCase());
  }).slice(0, 5);

  function toggleMenu(menu) {
    setOpenMenu((current) => current === menu ? "" : menu);
  }

  function openSession(session) {
    setSelectedSessionId(session.id);
    setActiveView("reports");
    setQuery("");
    setOpenMenu("");
  }

  return (
    <header className="topbar">
      <button className="icon-button mobile-menu" onClick={onMenu} aria-label="Open navigation"><Menu size={19} /></button>
      <div className="topbar-menu search-menu">
        <label className="search-box">
          <Search size={17} />
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpenMenu(event.target.value.trim() ? "search" : "");
            }}
            onFocus={() => query.trim() && setOpenMenu("search")}
            placeholder="Search sessions, services, validation output"
          />
        </label>
        {openMenu === "search" && (
          <div className="topbar-popover search-popover">
            <strong>Search results</strong>
            {searchResults.length ? searchResults.map((session) => (
              <button key={session.id} className="popover-row" onClick={() => openSession(session)}>
                <span>{session.title}</span>
                <small>{session.id} · {session.service} · {session.status}</small>
              </button>
            )) : <p>No matching RCA sessions found.</p>}
          </div>
        )}
      </div>
      <div className="topbar-actions">
        <label className="role-switcher">
          <span>Role</span>
          <select value={role} onChange={(event) => setRole(event.target.value)}>
            <option>Developer</option>
            <option>Admin</option>
          </select>
          <ChevronDown size={16} />
        </label>
        <div className="topbar-menu">
          <button className="icon-button" aria-label="Notifications" onClick={() => toggleMenu("notifications")}><Bell size={18} /></button>
          {openMenu === "notifications" && (
            <div className="topbar-popover">
              <strong>Notifications</strong>
              <button className="popover-row" onClick={() => { setActiveView("reports"); setOpenMenu(""); }}>
                <span>Patch validation waiting</span>
                <small>RCA-2048 needs kubectl dry-run before export.</small>
              </button>
              <button className="popover-row" onClick={() => { setActiveView("sessions"); setOpenMenu(""); }}>
                <span>Partial parser warning</span>
                <small>RCA-2047 has malformed Kubernetes event lines.</small>
              </button>
              <button className="text-button popover-action" onClick={() => { setOpenMenu(""); onNotice("Notifications marked as reviewed."); }}>Mark reviewed</button>
            </div>
          )}
        </div>
        <div className="topbar-menu">
          <button className="icon-button" aria-label="Help" onClick={() => toggleMenu("help")}><HelpCircle size={18} /></button>
          {openMenu === "help" && (
            <div className="topbar-popover">
              <strong>Help</strong>
              <button className="popover-row" onClick={() => { setActiveView("new"); setOpenMenu(""); }}>
                <span>Start guided RCA</span>
                <small>Create a session, add logs, attach config, run RCA.</small>
              </button>
              <button className="popover-row" onClick={() => { setActiveView("reports"); setOpenMenu(""); }}>
                <span>Review validated fixes</span>
                <small>Copy and download only after validator output passes.</small>
              </button>
              <button className="popover-row" onClick={() => { setActiveView("memory"); setOpenMenu(""); }}>
                <span>Use incident memory</span>
                <small>Compare current incidents with top-5 similar failures.</small>
              </button>
            </div>
          )}
        </div>
        <div className="topbar-menu">
          <button className="profile-button" aria-label="Profile" onClick={() => toggleMenu("profile")}><UserRound size={17} /><span>Qarib</span></button>
          {openMenu === "profile" && (
            <div className="topbar-popover profile-popover">
              <strong>Qarib Iqbal</strong>
              <p>LLM Engineer / RCA Reasoning</p>
              <button className="popover-row" onClick={() => { setActiveView("settings"); setOpenMenu(""); }}>
                <span>Profile settings</span>
                <small>Notification and account preferences.</small>
              </button>
              <button className="popover-row" onClick={() => { setRole(role === "Developer" ? "Admin" : "Developer"); setOpenMenu(""); }}>
                <span>Switch to {role === "Developer" ? "Admin" : "Developer"}</span>
                <small>Preview role-aware navigation.</small>
              </button>
            </div>
          )}
        </div>
        <button className="icon-button" aria-label="Sign out" onClick={onLogout}><X size={18} /></button>
      </div>
    </header>
  );
}

function DashboardView(props) {
  return (
    <section className="view-stack animate-in">
      <PageHeader
        title="Operations dashboard"
        description="Monitor RCA sessions, evidence quality, patch safety and incident memory from one review surface."
        actions={<><button className="button primary" onClick={() => props.setActiveView("new")}><Plus size={16} />New RCA Session</button><button className="button secondary" onClick={props.exportReport}><Download size={16} />Export report</button></>}
      />
      <div className="metrics-grid">
        {props.metrics.map((metric) => <StatCard key={metric.label} {...metric} />)}
      </div>
      <div className="main-grid">
        <Panel title="Priority RCA sessions" action={<button className="text-button" onClick={() => props.setActiveView("sessions")}>View all</button>}>
          <SessionTable sessions={props.sessions} selectedId={props.selectedSession.id} onSelect={props.setSelectedSessionId} />
        </Panel>
        <Panel title="Guided RCA workflow">
          <Workflow step={props.workflowStep} />
          <button className="button primary full" onClick={props.runRca}><Play size={16} />Run RCA analysis</button>
        </Panel>
      </div>
      <ReportSurface {...props} />
    </section>
  );
}

function SessionsView({ sessions, setSelectedSessionId, setActiveView }) {
  return (
    <section className="view-stack animate-in">
      <PageHeader title="RCA sessions" description="Browse troubleshooting sessions with parser status, confidence and impacted layer." />
      <FilterBar />
      <Panel title="Session registry">
        <SessionTable sessions={sessions} onSelect={(id) => { setSelectedSessionId(id); setActiveView("reports"); }} />
      </Panel>
      <div className="mobile-record-list">
        {sessions.map((session) => <RecordCard key={session.id} session={session} onOpen={() => { setSelectedSessionId(session.id); setActiveView("reports"); }} />)}
      </div>
    </section>
  );
}

function NewRcaView({ form, setForm, formError, handleCreateSession, workflowStep, setWorkflowStep, runRca }) {
  return (
    <section className="view-stack animate-in">
      <PageHeader title="New RCA session" description="Create a traceable incident, add logs and configuration context, then run evidence-based RCA." />
      <div className="two-column">
        <Panel title="Session details">
          <form className="form-grid" onSubmit={handleCreateSession}>
            <Field label="Incident title" helper="Use the visible failure symptom." value={form.title} onChange={(value) => setForm({ ...form, title: value })} placeholder="CrashLoopBackOff after env rollout" />
            <label className="field">
              <span>Environment type</span>
              <select value={form.environmentType} onChange={(event) => setForm({ ...form, environmentType: event.target.value })}>
                <option>Kubernetes</option>
                <option>Docker Compose</option>
                <option>CI/CD</option>
                <option>Cloud</option>
              </select>
              <small>Docker, Kubernetes, CI/CD and cloud logs are supported by the design.</small>
            </label>
            <Field label="Affected service" helper="Required for traceability." value={form.affectedService} onChange={(value) => setForm({ ...form, affectedService: value })} placeholder="api-gateway" error={formError} />
            <button className="button primary" type="submit"><Plus size={16} />Create Draft session</button>
          </form>
        </Panel>
        <Panel title="Artefact intake">
          <UploadPanel title="Log upload" icon={Upload} status="Parsed" detail="Docker log accepted, 1,248 events normalized" onAdvance={() => setWorkflowStep(Math.max(workflowStep, 2))} />
          <UploadPanel title="Config upload" icon={Code2} status="Warning" detail="Kubernetes YAML parsed with one missing secretRef" onAdvance={() => setWorkflowStep(Math.max(workflowStep, 3))} />
          <button className="button secondary full" onClick={runRca}><Play size={16} />Build evidence and run RCA</button>
        </Panel>
      </div>
      <ReportSurface selectedSession={seedSessions[0]} workflowStep={workflowStep} patchStatus="Pending validation" validatePatch={() => {}} feedback="Not submitted" setFeedback={() => {}} />
    </section>
  );
}

function ReportsView({ selectedSession, patchStatus, validatePatch, feedback, setFeedback }) {
  return (
    <section className="view-stack animate-in">
      <PageHeader title="RCA report" description="Evidence-backed root-cause candidates, validated remediation and incident memory references." />
      <ReportSurface selectedSession={selectedSession} workflowStep={6} patchStatus={patchStatus} validatePatch={validatePatch} feedback={feedback} setFeedback={setFeedback} />
    </section>
  );
}

function MemoryView() {
  return (
    <section className="view-stack animate-in">
      <PageHeader title="Incident memory" description="Top similar historical incidents from the ChromaDB-backed memory design." />
      <Panel title="Top-5 similar incidents">
        <SimilarIncidents />
      </Panel>
    </section>
  );
}

function AnalyticsView() {
  const bars = [
    { label: "Validation passed", value: 73 },
    { label: "Needs manual review", value: 18 },
    { label: "Parser partial", value: 12 },
    { label: "Negative feedback", value: 8 }
  ];
  return (
    <section className="view-stack animate-in">
      <PageHeader title="Admin analytics" description="RCA count, latency, validation pass/fail rate and feedback quality metrics." />
      <div className="metrics-grid">
        <StatCard label="RCA sessions" value="184" delta="+18 this sprint" icon={Gauge} tone="teal" />
        <StatCard label="Median latency" value="24s" delta="Target under 30s" icon={Clock3} tone="blue" />
        <StatCard label="Stored incidents" value="10,000" delta="Design target" icon={Database} tone="green" />
        <StatCard label="Denied admin actions" value="6" delta="RBAC audit" icon={ShieldCheck} tone="amber" />
      </div>
      <Panel title="Failure pattern distribution">
        <div className="bar-list">
          {bars.map((bar) => <ProgressRow key={bar.label} label={bar.label} value={bar.value} />)}
        </div>
      </Panel>
    </section>
  );
}

function AdminView({ archiveNotice, archiveIncident }) {
  return (
    <section className="view-stack animate-in">
      <PageHeader title="Admin control center" description="Manage incident memory, readiness checks and restricted actions." />
      {archiveNotice && <div className="notice success"><Check size={17} />{archiveNotice}</div>}
      <div className="two-column">
        <Panel title="Readiness checks">
          <div className="readiness-list">
            {readiness.map((item) => <ReadinessRow key={item.name} item={item} />)}
          </div>
        </Panel>
        <Panel title="Incident controls">
          <div className="admin-actions">
            {similarIncidents.slice(0, 4).map((incident) => (
              <div className="admin-row" key={incident.title}>
                <div>
                  <strong>{incident.title}</strong>
                  <span>{incident.cause}</span>
                </div>
                <button className="button danger ghost" onClick={() => archiveIncident(incident.title)}><Archive size={15} />Archive</button>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </section>
  );
}

function SettingsView({ role }) {
  return (
    <section className="view-stack animate-in">
      <PageHeader title="Settings" description="Profile and notification preferences for the prototype user." />
      <Panel title="Profile">
        <div className="settings-grid">
          <Detail label="Name" value="Qarib Iqbal" />
          <Detail label="Role" value={role} />
          <Detail label="Notifications" value="Unsafe fixes, validation failures, feedback trends" />
          <Detail label="Security" value="JWT protected route model" />
        </div>
      </Panel>
    </section>
  );
}

function ReportSurface({ selectedSession, workflowStep, patchStatus, validatePatch, feedback, setFeedback }) {
  return (
    <div className="report-grid">
      <Panel title="Evidence package">
        <EvidenceList />
      </Panel>
      <Panel title="Root-cause candidates">
        <CandidateList session={selectedSession} />
      </Panel>
      <Panel title="Remediation patch">
        <DiffViewer />
        <div className="button-row">
          <button className="button secondary" disabled={patchStatus !== "Ready"}><Copy size={16} />Copy fix</button>
          <button className="button secondary" disabled={patchStatus !== "Ready"}><Download size={16} />Download diff</button>
          <button className="button primary" onClick={validatePatch}><ShieldCheck size={16} />Validate patch</button>
        </div>
        <StatusBadge value={patchStatus} tone={patchStatus === "Ready" ? "success" : "warning"} />
      </Panel>
      <Panel title="Validation output">
        <pre className="terminal-output">{patchStatus === "Ready" ? validationOutput : "$ kubectl apply --dry-run=server -f deployment.yaml\nwaiting for validation...\nResult: patch remains Pending validation."}</pre>
      </Panel>
      <Panel title="Similar incidents">
        <SimilarIncidents compact />
      </Panel>
      <Panel title="Feedback">
        <FeedbackWidget feedback={feedback} setFeedback={setFeedback} />
      </Panel>
      <Panel title="Current workflow state">
        <Workflow step={workflowStep} compact />
      </Panel>
    </div>
  );
}

function PageHeader({ title, description, actions }) {
  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  );
}

function Panel({ title, action, children }) {
  return (
    <section className="panel">
      <div className="panel-header">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function StatCard({ label, value, delta, icon: Icon, tone }) {
  return (
    <div className={`stat-card tone-${tone}`}>
      <div className="stat-icon"><Icon size={18} /></div>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{delta}</small>
    </div>
  );
}

function SessionTable({ sessions, selectedId, onSelect }) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Incident</th>
            <th>Environment</th>
            <th>Service</th>
            <th>Status</th>
            <th>Confidence</th>
            <th>Last update</th>
          </tr>
        </thead>
        <tbody>
          {sessions.map((session) => (
            <tr key={session.id} className={selectedId === session.id ? "selected" : ""} onClick={() => onSelect?.(session.id)}>
              <td><strong>{session.title}</strong><span>{session.id} · {session.layer}</span></td>
              <td>{session.environment}</td>
              <td><code>{session.service}</code></td>
              <td><StatusBadge value={session.status} tone={statusTone(session.status)} /></td>
              <td><Confidence value={session.confidence} /></td>
              <td>{session.updated}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RecordCard({ session, onOpen }) {
  return (
    <button className="record-card" onClick={onOpen}>
      <strong>{session.title}</strong>
      <span>{session.environment} · {session.service}</span>
      <div><StatusBadge value={session.status} tone={statusTone(session.status)} /><Confidence value={session.confidence} /></div>
    </button>
  );
}

function FilterBar() {
  return (
    <div className="filter-bar">
      <label><Search size={16} /><input placeholder="Filter by service, status or incident" /></label>
      <select><option>All statuses</option><option>Draft</option><option>Analysing</option><option>Completed</option><option>Unsafe</option><option>Failed</option></select>
      <select><option>All environments</option><option>Docker</option><option>Kubernetes</option><option>CI/CD</option><option>Cloud</option></select>
      <button className="button secondary">Reset</button>
    </div>
  );
}

function Workflow({ step, compact = false }) {
  const steps = ["Create session", "Add logs", "Attach config", "Build evidence", "Run RCA", "Validate patch"];
  return (
    <ol className={`workflow ${compact ? "compact" : ""}`}>
      {steps.map((label, index) => (
        <li key={label} className={index + 1 < step ? "done" : index + 1 === step ? "current" : ""}>
          <span>{index + 1 < step ? <Check size={13} /> : index + 1}</span>
          <p>{label}</p>
        </li>
      ))}
    </ol>
  );
}

function EvidenceList() {
  return (
    <div className="evidence-list">
      {evidenceItems.map((item) => (
        <article className="evidence-item" key={item.source}>
          <StatusBadge value={item.severity} tone={item.severity === "High" ? "danger" : "warning"} />
          <div>
            <strong>{item.source}</strong>
            <p>{item.text}</p>
            <span>{item.linkedConfig}</span>
          </div>
        </article>
      ))}
    </div>
  );
}

function CandidateList({ session }) {
  const candidates = [
    { title: "Missing JWT secret blocks FastAPI startup", confidence: session.confidence || 86, layer: "Configuration", detail: "Evidence links the CrashLoopBackOff to a missing secretRef used during application settings initialization." },
    { title: "Readiness fails after backend exit", confidence: 68, layer: "Orchestration", detail: "Service cannot route to the pod because the container exits before readiness succeeds." },
    { title: "Network path is secondary symptom", confidence: 39, layer: "Networking", detail: "502 errors appear after the upstream pod is unavailable, not before the crash." }
  ];
  return (
    <div className="candidate-list">
      {candidates.map((candidate) => (
        <details key={candidate.title} open={candidate.confidence > 80}>
          <summary>
            <span><strong>{candidate.title}</strong><small>{candidate.layer}</small></span>
            <Confidence value={candidate.confidence} />
          </summary>
          <p>{candidate.detail}</p>
        </details>
      ))}
    </div>
  );
}

function DiffViewer() {
  return (
    <pre className="diff-viewer">
      {patchDiff.split("\n").map((line, index) => (
        <span key={`${line}-${index}`} className={line.startsWith("+") ? "added" : line.startsWith("-") ? "removed" : ""}>{line}</span>
      ))}
    </pre>
  );
}

function SimilarIncidents({ compact = false }) {
  return (
    <div className={`similar-list ${compact ? "compact" : ""}`}>
      {similarIncidents.map((incident) => (
        <article key={incident.title}>
          <div>
            <strong>{incident.title}</strong>
            <span>{incident.cause}</span>
          </div>
          <b>{incident.score}</b>
          {!compact && <p>{incident.fix}</p>}
        </article>
      ))}
    </div>
  );
}

function FeedbackWidget({ feedback, setFeedback }) {
  return (
    <div className="feedback-widget">
      <p>Current feedback: <strong>{feedback}</strong></p>
      <div className="button-row">
        <button className="button secondary" onClick={() => setFeedback("Useful RCA")}>Thumbs up</button>
        <button className="button secondary" onClick={() => setFeedback("Missing context")}>Needs more context</button>
      </div>
      <textarea placeholder="Optional comment for admin analytics" />
    </div>
  );
}

function UploadPanel({ title, icon: UploadIcon, status, detail, onAdvance }) {
  return (
    <div className="upload-panel">
      <div className="upload-icon"><UploadIcon size={18} /></div>
      <div>
        <strong>{title}</strong>
        <span>{detail}</span>
      </div>
      <StatusBadge value={status} tone={status === "Parsed" ? "success" : "warning"} />
      <button className="button secondary" onClick={onAdvance}>Use sample</button>
    </div>
  );
}

function Field({ label, helper, value, onChange, placeholder, error }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
      {helper && <small>{helper}</small>}
      {error && <em>{error}</em>}
    </label>
  );
}

function ReadinessRow({ item }) {
  return (
    <div className="readiness-row">
      <Server size={17} />
      <div><strong>{item.name}</strong><span>{item.detail}</span></div>
      <StatusBadge value={item.status} tone={item.status === "Ready" ? "success" : "warning"} />
    </div>
  );
}

function ProgressRow({ label, value }) {
  return (
    <div className="progress-row">
      <div><span>{label}</span><strong>{value}%</strong></div>
      <div className="progress-track"><span style={{ width: `${value}%` }} /></div>
    </div>
  );
}

function Detail({ label, value }) {
  return <div className="detail"><span>{label}</span><strong>{value}</strong></div>;
}

function StatusBadge({ value, tone = "neutral", icon: BadgeIcon }) {
  return <span className={`status-badge ${tone}`}>{BadgeIcon && <BadgeIcon size={13} />}{value}</span>;
}

function Confidence({ value }) {
  return (
    <div className="confidence">
      <span>{value}%</span>
      <div><i style={{ width: `${Math.max(value, 4)}%` }} /></div>
    </div>
  );
}

function statusTone(status) {
  return {
    Completed: "success",
    Analysing: "info",
    Draft: "neutral",
    Unsafe: "warning",
    Failed: "danger"
  }[status] ?? "neutral";
}

createRoot(document.getElementById("root")).render(<App />);
