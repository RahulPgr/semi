import React from "react";
import { Zap, ShieldCheck, CreditCard, Users, Heart } from "lucide-react";

export const Footer = () => {
  return (
    <footer
      className="site-footer"
      style={{
        background:
          "linear-gradient(180deg, rgba(20, 12, 46, 0.9), rgba(7, 3, 18, 0.98))",
        borderTop: "1px solid var(--border-color)",
        padding: "3rem 0 2rem 0",
        marginTop: "4rem",
      }}
    >
      <div className="container">
        <div className="grid-4" style={{ marginBottom: "2.5rem" }}>
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.6rem",
                marginBottom: "1rem",
              }}
            >
              <Zap size={22} style={{ color: "var(--lime)" }} />
              <h3 style={{ fontSize: "1.2rem" }}>
                Quick<span className="gradient-text">Court</span>
              </h3>
            </div>
            <p
              style={{
                fontSize: "0.88rem",
                color: "var(--text-muted)",
                lineHeight: 1.6,
              }}
            >
              The all-in-one sports platform. Book venues online, join open solo
              games, split court fees effortlessly with friends, and manage
              facility operations.
            </p>
          </div>

          <div>
            <h4
              style={{
                fontSize: "0.95rem",
                marginBottom: "1rem",
                color: "#fff",
              }}
            >
              Platform Features
            </h4>
            <ul
              style={{
                listStyle: "none",
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
                fontSize: "0.85rem",
                color: "var(--text-muted)",
              }}
            >
              <li>⚡ Online Venue Booking</li>
              <li>🤝 Solo Player Matchmaking ("Join a Game")</li>
              <li>💸 Split-pay teammate tracking</li>
              <li>📊 Owner Analytics & Slot Management</li>
              <li>🛡️ Admin Facility Approvals</li>
            </ul>
          </div>

          <div>
            <h4
              style={{
                fontSize: "0.95rem",
                marginBottom: "1rem",
                color: "#fff",
              }}
            >
              Popular Sports
            </h4>
            <ul
              style={{
                listStyle: "none",
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
                fontSize: "0.85rem",
                color: "var(--text-muted)",
              }}
            >
              <li>🏸 Badminton Courts</li>
              <li>⚽ Football & Futsal Turf</li>
              <li>🎾 Pickleball Courts</li>
              <li>🤼 Kabaddi Mat Arenas</li>
              <li>🏏 Indoor Cricket Nets</li>
            </ul>
          </div>

          <div>
            <h4
              style={{
                fontSize: "0.95rem",
                marginBottom: "1rem",
                color: "#fff",
              }}
            >
              Security & Peace of Mind
            </h4>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.8rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontSize: "0.85rem",
                  color: "var(--text-muted)",
                }}
              >
                <ShieldCheck size={18} style={{ color: "var(--lime)" }} />
                <span>Admin-approved facilities</span>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontSize: "0.85rem",
                  color: "var(--text-muted)",
                }}
              >
                <CreditCard
                  size={18}
                  style={{ color: "var(--accent-secondary)" }}
                />
                <span>Split-pay tracking for teammates</span>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontSize: "0.85rem",
                  color: "var(--text-muted)",
                }}
              >
                <Users size={18} style={{ color: "var(--accent-purple)" }} />
                <span>Active Solo Community</span>
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            borderTop: "1px solid var(--border-color)",
            paddingTop: "1.5rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: "0.82rem",
            color: "var(--text-subtle)",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <div>
            © {new Date().getFullYear()} QuickCourt Inc. All rights reserved.
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
            Built with{" "}
            <Heart size={14} style={{ color: "var(--accent-danger)" }} /> for
            sports enthusiasts everywhere.
          </div>
        </div>
      </div>
    </footer>
  );
};
