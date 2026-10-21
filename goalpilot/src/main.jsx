import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css';
import App from './App.jsx';
import { UserProvider } from './context/UserContext.jsx';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Uncaught React Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: "100vh",
          backgroundColor: "#0A0D14",
          color: "#F8FAFC",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          fontFamily: "'Inter', sans-serif"
        }}>
          <div style={{
            maxWidth: "600px",
            width: "100%",
            backgroundColor: "#1E293B",
            border: "1px solid #334155",
            borderRadius: "16px",
            padding: "32px",
            boxShadow: "0 10px 30px rgba(0,0,0,0.5)"
          }}>
            <h2 style={{ color: "#EF4444", marginBottom: "12px", fontSize: "1.4rem" }}>Application Exception Caught</h2>
            <p style={{ color: "#94A3B8", marginBottom: "20px", fontSize: "0.95rem" }}>
              GoalPilot AI encountered a client-side rendering error.
            </p>
            <pre style={{
              backgroundColor: "#0F172A",
              color: "#FCA5A5",
              padding: "16px",
              borderRadius: "8px",
              overflowX: "auto",
              fontSize: "0.85rem",
              marginBottom: "20px",
              whiteSpace: "pre-wrap"
            }}>
              {this.state.error?.toString()}
            </pre>
            <button
              onClick={() => {
                localStorage.clear();
                window.location.href = "/";
              }}
              style={{
                backgroundColor: "#EA580C",
                color: "#FFFFFF",
                border: "none",
                padding: "10px 24px",
                borderRadius: "999px",
                fontWeight: "600",
                cursor: "pointer"
              }}
            >
              Reset Session & Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <UserProvider>
        <App />
      </UserProvider>
    </ErrorBoundary>
  </StrictMode>,
);
