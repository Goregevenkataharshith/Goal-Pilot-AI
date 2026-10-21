import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import { useUser } from "../context/UserContext";
import { 
  getUserApplicationsFromFirestore, 
  addUserApplicationToFirestore, 
  updateUserApplicationInFirestore, 
  deleteUserApplicationFromFirestore 
} from "../services/firebaseService";
import "./Applications.css";

function Applications() {
  const { user, firebaseUser } = useUser();
  const uid = firebaseUser?.uid || user?.uid;
  const userGoal = user?.primaryGoal || user?.selectedGoal || user?.targetRole || "Career Goal";

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // New Application Form State
  const [company, setCompany] = useState("");
  const [position, setPosition] = useState("");
  const [location, setLocation] = useState("Hybrid / Remote");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [status, setStatus] = useState("Applied");

  useEffect(() => {
    let isMounted = true;
    async function loadApps() {
      setLoading(true);
      try {
        const userApps = await getUserApplicationsFromFirestore(uid);
        if (isMounted) {
          setApplications(userApps || []);
        }
      } catch (err) {
        console.error("Error loading applications:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadApps();
    return () => { isMounted = false; };
  }, [uid, userGoal]);

  const getBadgeClass = (statusStr) => {
    switch (statusStr) {
      case "Interview Scheduled":
      case "Exam Scheduled":
        return "badge-interview";
      case "Offer Extended":
      case "Selected":
        return "badge-offer";
      case "Under Review":
      case "In Review":
      case "Preparation Phase":
        return "badge-review";
      default:
        return "badge-review";
    }
  };

  const handleAddApplication = async (e) => {
    e.preventDefault();
    if (!company.trim() || !position.trim()) return;

    const formattedDate = new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });

    const newAppData = {
      company: company.trim(),
      position: position.trim(),
      location: location.trim(),
      date: formattedDate,
      status: status,
      badgeClass: getBadgeClass(status)
    };

    const created = await addUserApplicationToFirestore(uid, newAppData);
    setApplications(prev => [created, ...prev]);

    // Reset & close
    setCompany("");
    setPosition("");
    setLocation("Hybrid / Remote");
    setStatus("Applied");
    setShowModal(false);
  };

  const handleStatusChange = async (appId, newStatus) => {
    const nextBadge = getBadgeClass(newStatus);
    setApplications(prev => prev.map(a => (a.appId === appId || a.id === appId) ? { ...a, status: newStatus, badgeClass: nextBadge } : a));

    if (uid) {
      await updateUserApplicationInFirestore(uid, appId, { status: newStatus, badgeClass: nextBadge });
    }
  };

  const handleDelete = async (appId, e) => {
    e.stopPropagation();
    setApplications(prev => prev.filter(a => a.appId !== appId && a.id !== appId));
    if (uid) {
      await deleteUserApplicationFromFirestore(uid, appId);
    }
  };

  return (
    <div className="app-container">
      <Sidebar />

      <main className="main-content apps-main">
        <div className="apps-header">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px" }}>
            <div>
              <h1 className="apps-title">Career Applications & Selection Tracker</h1>
              <p className="apps-sub">Track your active exam registrations, job applications, SSB entries, and internships for <strong>{userGoal}</strong>.</p>
            </div>
            <button 
              className="btn-gp-primary" 
              onClick={() => setShowModal(true)}
              style={{ borderRadius: "999px", padding: "10px 22px" }}
            >
              + Track New Opportunity
            </button>
          </div>
        </div>

        <div className="gp-card apps-table-card">
          <div className="apps-table-header">
            <h2 className="card-heading">Active Pipeline ({applications.length})</h2>
            <span style={{ fontSize: "0.85rem", color: "#64748B" }}>
              Keep your milestones and interview dates organized in real time.
            </span>
          </div>

          {loading ? (
            <div style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)" }}>Loading applications pipeline...</div>
          ) : applications.length === 0 ? (
            <div style={{ textAlign: "center", padding: "48px 20px" }}>
              <span className="material-symbols-outlined" style={{ fontSize: "48px", color: "#CBD5E1", marginBottom: "12px" }}>work_outline</span>
              <h3 style={{ fontSize: "1.1rem", color: "#1E293B", marginBottom: "6px" }}>No Applications Tracked Yet</h3>
              <p style={{ color: "#64748B", fontSize: "0.9rem", marginBottom: "20px" }}>Click "+ Track New Opportunity" to log your first target job, entry, or exam.</p>
              <button className="btn-gp-primary" onClick={() => setShowModal(true)} style={{ borderRadius: "999px" }}>
                + Track New Opportunity
              </button>
            </div>
          ) : (
            <div className="apps-list">
              {applications.map((app) => {
                const aId = app.appId || app.id;
                return (
                  <div key={aId} className="app-item-row" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "14px", flex: 1, minWidth: "240px" }}>
                      <div className="app-company-icon">
                        <span className="material-symbols-outlined">domain</span>
                      </div>

                      <div className="app-details">
                        <div className="app-pos-title">{app.position}</div>
                        <div className="app-company-meta">{app.company} • {app.location}</div>
                      </div>
                    </div>

                    <div className="app-date" style={{ minWidth: "100px" }}>{app.date}</div>

                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <select
                        value={app.status}
                        onChange={(e) => handleStatusChange(aId, e.target.value)}
                        className={`app-status-badge ${app.badgeClass}`}
                        style={{ border: "none", cursor: "pointer", outline: "none", fontFamily: "inherit" }}
                      >
                        <option value="Applied">Applied</option>
                        <option value="Under Review">Under Review</option>
                        <option value="Interview Scheduled">Interview Scheduled</option>
                        <option value="Exam Scheduled">Exam Scheduled</option>
                        <option value="Offer Extended">Offer Extended</option>
                        <option value="Selected">Selected</option>
                        <option value="Preparation Phase">Preparation Phase</option>
                      </select>

                      <button
                        type="button"
                        onClick={(e) => handleDelete(aId, e)}
                        style={{ background: "none", border: "none", color: "#94A3B8", cursor: "pointer", padding: "6px" }}
                        title="Delete application"
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>delete</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal: Track New Opportunity */}
        {showModal && (
          <div 
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(15, 23, 42, 0.6)",
              backdropFilter: "blur(4px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 9999,
              padding: "20px"
            }}
            onClick={() => setShowModal(false)}
          >
            <div 
              className="gp-card" 
              style={{ maxWidth: "500px", width: "100%", padding: "28px" }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                <h3 style={{ fontSize: "1.25rem", fontWeight: "800", color: "#1E293B", margin: 0 }}>
                  Track New Career Opportunity
                </h3>
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748B" }}
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleAddApplication}>
                <div style={{ marginBottom: "16px" }}>
                  <label style={{ display: "block", fontSize: "0.88rem", fontWeight: 700, color: "#334155", marginBottom: "6px" }}>
                    Organization / Company / Exam Board *
                  </label>
                  <input
                    type="text"
                    className="auth-input"
                    placeholder="e.g. UPSC, Indian Navy, Google, ISRO, TCS"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    required
                  />
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <label style={{ display: "block", fontSize: "0.88rem", fontWeight: 700, color: "#334155", marginBottom: "6px" }}>
                    Role / Position / Exam Name *
                  </label>
                  <input
                    type="text"
                    className="auth-input"
                    placeholder={`e.g. ${userGoal} / Graduate Trainee / CDS 2026`}
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "16px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.88rem", fontWeight: 700, color: "#334155", marginBottom: "6px" }}>
                      Location / Mode
                    </label>
                    <input
                      type="text"
                      className="auth-input"
                      placeholder="e.g. Remote, Delhi, Bangalore"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "0.88rem", fontWeight: 700, color: "#334155", marginBottom: "6px" }}>
                      Date / Deadline
                    </label>
                    <input
                      type="date"
                      className="auth-input"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: "24px" }}>
                  <label style={{ display: "block", fontSize: "0.88rem", fontWeight: 700, color: "#334155", marginBottom: "6px" }}>
                    Current Pipeline Status
                  </label>
                  <select
                    className="auth-input"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="Applied">Applied</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Interview Scheduled">Interview Scheduled</option>
                    <option value="Exam Scheduled">Exam Scheduled</option>
                    <option value="Offer Extended">Offer Extended</option>
                    <option value="Selected">Selected</option>
                    <option value="Preparation Phase">Preparation Phase</option>
                  </select>
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}>
                  <button type="button" className="btn-gp-secondary" onClick={() => setShowModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-gp-primary">
                    Save Opportunity
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Applications;
