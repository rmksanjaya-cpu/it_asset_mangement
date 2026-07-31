import React from "react";

export const Header = () => {
  return (
    <header className="top-header">
      <div className="header-title">
        <h2>Financial Overview</h2>
      </div>
      <div className="header-actions">
        <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
          <span style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>FY 2026</span>
          <button 
            className="user-profile-btn"
            aria-label="User Profile"
          >
            <span aria-hidden="true">KR</span>
          </button>
        </div>
      </div>
    </header>
  );
};
