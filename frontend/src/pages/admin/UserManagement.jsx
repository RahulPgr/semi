import React, { useState } from "react";
import { SafeImage } from "../../components/SafeImage";
import { useApp } from "../../context/AppContext";
import { Search, Ban, CheckCircle2, History, X, Shield } from "lucide-react";

export const UserManagement = () => {
  const { users, bookings, toggleUserBan } = useApp();

  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedUserHistory, setSelectedUserHistory] = useState(null);

  // Statistics
  const totalUsersCount = users.length;
  const playersCount = users.filter(
    (u) => u.role === "User" || u.role === "Player",
  ).length;
  const ownersCount = users.filter((u) => u.role === "Facility Owner").length;
  const bannedCount = users.filter((u) => u.status === "Banned").length;

  const filteredUsers = users.filter((u) => {
    if (!u) return false;
    const matchesSearch =
      (u.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.email || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === "All" || u.role === roleFilter;
    const matchesStatus = statusFilter === "All" || u.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const getUserBookings = (userId, email) => {
    return bookings.filter((b) => b.userId === userId || b.userEmail === email);
  };

  return (
    <div
      className="container animate-fade"
      style={{ paddingTop: "2.5rem", paddingBottom: "4rem" }}
    >
      {/* Header */}
      <div style={{ marginBottom: "2rem" }}>
        <div className="badge badge-purple" style={{ marginBottom: "0.4rem" }}>
          <Shield size={14} /> Platform Governance
        </div>
        <h1 style={{ fontSize: "2.3rem", margin: 0, fontWeight: 800 }}>
          User & Owner Directory
        </h1>
        <p
          style={{
            color: "var(--text-muted)",
            fontSize: "0.92rem",
            marginTop: "0.3rem",
          }}
        >
          Manage accounts, perform moderation actions, and inspect customer
          booking activity.
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid-4" style={{ marginBottom: "2rem" }}>
        <div
          className="glass-panel"
          style={{
            padding: "1.2rem 1.4rem",
            borderLeft: "4px solid var(--accent-primary)",
          }}
        >
          <div
            style={{
              fontSize: "0.78rem",
              color: "var(--text-muted)",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Registered Accounts
          </div>
          <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#fff" }}>
            {totalUsersCount}
          </div>
        </div>

        <div
          className="glass-panel"
          style={{
            padding: "1.2rem 1.4rem",
            borderLeft: "4px solid var(--accent-emerald)",
          }}
        >
          <div
            style={{
              fontSize: "0.78rem",
              color: "var(--text-muted)",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Active Players
          </div>
          <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#fff" }}>
            {playersCount}
          </div>
        </div>

        <div
          className="glass-panel"
          style={{
            padding: "1.2rem 1.4rem",
            borderLeft: "4px solid var(--accent-cyan)",
          }}
        >
          <div
            style={{
              fontSize: "0.78rem",
              color: "var(--text-muted)",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Facility Owners
          </div>
          <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#fff" }}>
            {ownersCount}
          </div>
        </div>

        <div
          className="glass-panel"
          style={{
            padding: "1.2rem 1.4rem",
            borderLeft: "4px solid var(--accent-danger)",
          }}
        >
          <div
            style={{
              fontSize: "0.78rem",
              color: "var(--text-muted)",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Suspended / Banned
          </div>
          <div
            style={{
              fontSize: "1.5rem",
              fontWeight: 800,
              color: bannedCount > 0 ? "#fda4af" : "#fff",
            }}
          >
            {bannedCount}
          </div>
        </div>
      </div>

      {/* Control Toolbar */}
      <div
        className="glass-panel"
        style={{ padding: "1.4rem", marginBottom: "2rem" }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
            {["All", "User", "Facility Owner", "Admin"].map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setRoleFilter(role)}
                className={`btn btn-sm ${roleFilter === role ? "btn-primary" : "btn-secondary"}`}
                style={{
                  fontSize: "0.82rem",
                  padding: "0.45rem 0.9rem",
                  borderRadius: "20px",
                }}
              >
                {role === "All" ? "All Roles" : role}
              </button>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              gap: "0.8rem",
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            <div style={{ position: "relative", width: "250px" }}>
              <input
                type="text"
                className="form-input"
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ paddingLeft: "2.4rem", fontSize: "0.85rem" }}
              />
              <Search
                size={16}
                style={{
                  position: "absolute",
                  left: "0.8rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--text-muted)",
                }}
              />
            </div>

            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{
                width: "auto",
                fontSize: "0.82rem",
                padding: "0.45rem 2rem 0.45rem 0.8rem",
              }}
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active Only</option>
              <option value="Banned">Banned Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* User Table Card List */}
      <div className="glass-panel" style={{ padding: "1.5rem" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {filteredUsers.map((user) => {
            const history = getUserBookings(user.id, user.email);
            const isBanned = user.status === "Banned";

            return (
              <div
                key={user.id}
                style={{
                  background: "rgba(255, 255, 255, 0.03)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "var(--radius-md)",
                  padding: "1rem 1.4rem",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "1rem",
                }}
              >
                <div
                  style={{ display: "flex", alignItems: "center", gap: "1rem" }}
                >
                  <SafeImage
                    src={user.avatar}
                    alt={user.name}
                    fallbackName={user.name}
                    style={{
                      width: "46px",
                      height: "46px",
                      borderRadius: "50%",
                      objectFit: "cover",
                    }}
                  />

                  <div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.6rem",
                      }}
                    >
                      <h4 style={{ fontSize: "1.1rem", margin: 0 }}>
                        {user.name}
                      </h4>
                      <span
                        className={`badge ${
                          user.role === "Admin"
                            ? "badge-purple"
                            : user.role === "Facility Owner"
                              ? "badge-cyan"
                              : "badge-emerald"
                        }`}
                        style={{ fontSize: "0.65rem" }}
                      >
                        {user.role}
                      </span>
                      <span
                        className={`badge ${isBanned ? "badge-danger" : "badge-emerald"}`}
                        style={{ fontSize: "0.65rem" }}
                      >
                        {user.status}
                      </span>
                    </div>

                    <div
                      style={{
                        fontSize: "0.85rem",
                        color: "var(--text-muted)",
                        marginTop: "0.2rem",
                      }}
                    >
                      {user.email} • {user.phone || "Phone N/A"} •{" "}
                      <strong>{history.length} Bookings</strong>
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "0.6rem" }}>
                  <button
                    type="button"
                    onClick={() => setSelectedUserHistory(user)}
                    className="btn btn-secondary btn-sm"
                  >
                    <History size={14} /> Booking History ({history.length})
                  </button>

                  {user.role !== "Admin" && (
                    <button
                      type="button"
                      onClick={() => toggleUserBan(user.id)}
                      className={`btn btn-sm ${isBanned ? "btn-primary" : "btn-outline-danger"}`}
                    >
                      {isBanned ? (
                        <CheckCircle2 size={14} />
                      ) : (
                        <Ban size={14} />
                      )}
                      {isBanned ? "Unban Account" : "Ban User"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* USER BOOKING HISTORY INSPECTION MODAL */}
      {selectedUserHistory && (
        <div className="modal-overlay">
          <div
            className="modal-content animate-fade"
            style={{ maxWidth: "600px" }}
          >
            <button
              type="button"
              aria-label="Close"
              onClick={() => setSelectedUserHistory(null)}
              style={{
                position: "absolute",
                top: "1rem",
                right: "1rem",
                background: "none",
                border: "none",
                color: "#fff",
                cursor: "pointer",
              }}
            >
              <X size={20} />
            </button>

            <h3 style={{ fontSize: "1.3rem", marginBottom: "0.2rem" }}>
              Booking History for {selectedUserHistory.name}
            </h3>
            <p
              style={{
                fontSize: "0.85rem",
                color: "var(--text-muted)",
                marginBottom: "1.5rem",
              }}
            >
              {selectedUserHistory.email}
            </p>

            {getUserBookings(selectedUserHistory.id, selectedUserHistory.email)
              .length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "2rem",
                  color: "var(--text-muted)",
                }}
              >
                No booking records found for this user.
              </div>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.8rem",
                  maxHeight: "350px",
                  overflowY: "auto",
                }}
              >
                {getUserBookings(
                  selectedUserHistory.id,
                  selectedUserHistory.email,
                ).map((b) => (
                  <div
                    key={b.id}
                    style={{
                      background: "rgba(18,11,40,0.6)",
                      padding: "0.85rem 1rem",
                      borderRadius: "var(--radius-md)",
                      border: "1px solid var(--border-color)",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: "0.9rem",
                          fontWeight: 700,
                          color: "#fff",
                        }}
                      >
                        {b.venueName}
                      </div>
                      <div
                        style={{
                          fontSize: "0.8rem",
                          color: "var(--text-muted)",
                        }}
                      >
                        {b.courtName} • {b.date} ({b.timeSlot})
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div
                        style={{
                          fontSize: "0.95rem",
                          fontWeight: 800,
                          color: "var(--accent-light)",
                        }}
                      >
                        ${b.totalPrice}
                      </div>
                      <span
                        className="badge badge-emerald"
                        style={{ fontSize: "0.6rem" }}
                      >
                        {b.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
