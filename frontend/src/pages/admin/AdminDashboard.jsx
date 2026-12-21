import React, { useState } from "react";
import { SafeImage } from "../../components/SafeImage";
import { useApp } from "../../context/AppContext";
import {
  SimpleBarChart,
  SportsPopularityChart,
} from "../../components/SimpleChart";
import { Shield, CheckCircle2, XCircle, Eye, X } from "lucide-react";

export const AdminDashboard = () => {
  const {
    venues,
    courts = [],
    users,
    bookings,
    globalStats,
    reports,
    approveFacility,
    rejectFacility,
    resolveReport,
  } = useApp();

  const [activeAdminTab, setActiveAdminTab] = useState("overview"); // 'overview', 'approvals', 'moderation'
  const [selectedFacilityForReview, setSelectedFacilityForReview] =
    useState(null);
  const [reviewComments, setReviewComments] = useState("");

  const pendingVenues = venues.filter((v) => v.status === "Pending");
  const totalOwnersCount = users.filter(
    (u) => u.role === "Facility Owner",
  ).length;

  const handleApprove = (venueId) => {
    approveFacility(venueId, reviewComments || "Approved by Platform Admin");
    setSelectedFacilityForReview(null);
    setReviewComments("");
  };

  const handleReject = (venueId) => {
    rejectFacility(
      venueId,
      reviewComments || "Does not satisfy facility guidelines",
    );
    setSelectedFacilityForReview(null);
    setReviewComments("");
  };

  const activeBookings = bookings.filter(
    (booking) => booking.status !== "Cancelled",
  );
  const bookingTrends = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
    (label, index) => ({
      label,
      count: activeBookings.filter((booking) => {
        const date = new Date(`${booking.date}T00:00:00`);
        return (
          !Number.isNaN(date.getTime()) && (date.getDay() + 6) % 7 === index
        );
      }).length,
    }),
  );
  const usersByRole = ["User", "Facility Owner", "Admin"].map((label) => ({
    label: label === "Facility Owner" ? "Owners" : `${label}s`,
    count: users.filter((user) => user.role === label).length,
  }));
  const venueStatusData = ["Approved", "Pending", "Rejected"].map((label) => ({
    label,
    count: venues.filter((venue) => venue.status === label).length,
  }));
  const sportsDemand = [
    "Cricket",
    "Football",
    "Pickleball",
    "Badminton",
    "Kabaddi",
  ]
    .map((name) => {
      const count = activeBookings.filter(
        (booking) => booking.sport === name,
      ).length;
      return {
        name,
        percentage: activeBookings.length
          ? Math.round((count / activeBookings.length) * 100)
          : 0,
      };
    })
    .sort((a, b) => b.percentage - a.percentage);
  const revenueByVenue = venues
    .map((venue) => ({
      label: venue.name.split(" ").slice(0, 2).join(" "),
      gross: activeBookings
        .filter((booking) => booking.venueId === venue.id)
        .reduce((sum, booking) => sum + Number(booking.totalPrice || 0), 0),
    }))
    .sort((a, b) => b.gross - a.gross)
    .slice(0, 5);

  const totalActiveCourtsCount =
    courts && courts.length > 0 ? courts.length : venues.length;

  return (
    <div
      className="container animate-fade"
      style={{ paddingTop: "2.5rem", paddingBottom: "4rem" }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "2rem",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div>
          <div
            className="badge badge-purple"
            style={{ marginBottom: "0.4rem" }}
          >
            <Shield size={14} /> Platform Administrator Portal
          </div>
          <h1 style={{ fontSize: "2.2rem", margin: 0 }}>
            Global Governance & Approvals
          </h1>
          <p
            style={{
              color: "var(--text-muted)",
              fontSize: "0.9rem",
              marginTop: "0.3rem",
            }}
          >
            Platform metrics, facility verification queue, and community
            moderation
          </p>
        </div>

        {/* Tab Selector */}
        <div
          className="filter-bar-group"
          style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}
        >
          <button
            type="button"
            onClick={() => setActiveAdminTab("overview")}
            className={`btn btn-sm ${activeAdminTab === "overview" ? "btn-primary" : "btn-secondary"}`}
          >
            Global Analytics
          </button>
          <button
            type="button"
            onClick={() => setActiveAdminTab("approvals")}
            className={`btn btn-sm ${activeAdminTab === "approvals" ? "badge-purple" : "btn-secondary"}`}
            style={{ position: "relative" }}
          >
            Facility Approvals
            {pendingVenues.length > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: "-5px",
                  right: "-5px",
                  background: "var(--accent-danger)",
                  color: "#fff",
                  width: "18px",
                  height: "18px",
                  borderRadius: "50%",
                  fontSize: "0.7rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                }}
              >
                {pendingVenues.length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveAdminTab("moderation")}
            className={`btn btn-sm ${activeAdminTab === "moderation" ? "btn-accent" : "btn-secondary"}`}
          >
            Reports ({reports.length})
          </button>
        </div>
      </div>

      {/* GLOBAL STATS OVERVIEW CARDS */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1rem",
          marginBottom: "2rem",
        }}
      >
        <div className="glass-panel" style={{ padding: "1.2rem" }}>
          <div
            style={{
              fontSize: "0.8rem",
              color: "var(--text-muted)",
              marginBottom: "0.4rem",
            }}
          >
            Total Users
          </div>
          <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "#fff" }}>
            {globalStats.totalUsers ?? users.length}
          </div>
          <div
            style={{
              fontSize: "0.75rem",
              color: "var(--accent-light)",
              marginTop: "0.2rem",
            }}
          >
            Active sports community
          </div>
        </div>

        <div className="glass-panel" style={{ padding: "1.2rem" }}>
          <div
            style={{
              fontSize: "0.8rem",
              color: "var(--text-muted)",
              marginBottom: "0.4rem",
            }}
          >
            Facility Owners
          </div>
          <div
            style={{
              fontSize: "1.8rem",
              fontWeight: 800,
              color: "var(--accent-secondary)",
            }}
          >
            {globalStats.totalOwners ?? totalOwnersCount}
          </div>
          <div
            style={{
              fontSize: "0.75rem",
              color: "var(--text-muted)",
              marginTop: "0.2rem",
            }}
          >
            Facility owner accounts
          </div>
        </div>

        <div className="glass-panel" style={{ padding: "1.2rem" }}>
          <div
            style={{
              fontSize: "0.8rem",
              color: "var(--text-muted)",
              marginBottom: "0.4rem",
            }}
          >
            Total Bookings
          </div>
          <div
            style={{
              fontSize: "1.8rem",
              fontWeight: 800,
              color: "var(--accent-light)",
            }}
          >
            {globalStats.totalBookings ?? bookings.length}
          </div>
          <div
            style={{
              fontSize: "0.75rem",
              color: "var(--accent-light)",
              marginTop: "0.2rem",
            }}
          >
            Court reservations
          </div>
        </div>

        <div className="glass-panel" style={{ padding: "1.2rem" }}>
          <div
            style={{
              fontSize: "0.8rem",
              color: "var(--text-muted)",
              marginBottom: "0.4rem",
            }}
          >
            Total Active Courts
          </div>
          <div
            style={{ fontSize: "1.8rem", fontWeight: 800, color: "#3aa6a0" }}
          >
            {totalActiveCourtsCount}
          </div>
          <div
            style={{
              fontSize: "0.75rem",
              color: "var(--text-muted)",
              marginTop: "0.2rem",
            }}
          >
            Operational courts
          </div>
        </div>

        <div className="glass-panel" style={{ padding: "1.2rem" }}>
          <div
            style={{
              fontSize: "0.8rem",
              color: "var(--text-muted)",
              marginBottom: "0.4rem",
            }}
          >
            Pending Approvals
          </div>
          <div
            style={{
              fontSize: "1.8rem",
              fontWeight: 800,
              color:
                pendingVenues.length > 0 ? "#e8a33d" : "var(--accent-light)",
            }}
          >
            {pendingVenues.length}
          </div>
          <div
            style={{
              fontSize: "0.75rem",
              color: "var(--text-muted)",
              marginTop: "0.2rem",
            }}
          >
            Action required
          </div>
        </div>
      </div>

      {/* TAB 1: OVERVIEW CHARTS */}
      {activeAdminTab === "overview" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
          <div className="grid-2">
            <SimpleBarChart
              title="Bookings by Weekday"
              data={bookingTrends}
              xKey="label"
              yKey="count"
              color="#9bc53d"
            />
            <SimpleBarChart
              title="Users by Role"
              data={usersByRole}
              xKey="label"
              yKey="count"
              color="#2f8f89"
            />
          </div>

          <div className="grid-3">
            <SimpleBarChart
              title="Facilities by Approval Status"
              data={venueStatusData}
              xKey="label"
              yKey="count"
              color="#e8a33d"
            />
            <SportsPopularityChart data={sportsDemand} />
            <SimpleBarChart
              title="Recorded Booking Revenue by Venue ($)"
              data={revenueByVenue}
              xKey="label"
              yKey="gross"
              color="#7c6aae"
            />
          </div>
        </div>
      )}

      {/* TAB 2: FACILITY APPROVAL PAGE */}
      {activeAdminTab === "approvals" && (
        <div className="glass-panel" style={{ padding: "1.5rem" }}>
          <h3 style={{ fontSize: "1.3rem", marginBottom: "1.2rem" }}>
            Pending Facility Registrations ({pendingVenues.length})
          </h3>

          {pendingVenues.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "3rem 1rem",
                color: "var(--text-muted)",
              }}
            >
              <CheckCircle2
                size={36}
                style={{
                  color: "var(--accent-primary)",
                  marginBottom: "0.8rem",
                }}
              />
              <div>All facility registration requests have been reviewed!</div>
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "1.2rem",
              }}
            >
              {pendingVenues.map((venue) => (
                <div
                  key={venue.id}
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid var(--border-glow)",
                    borderRadius: "var(--radius-md)",
                    padding: "1.2rem 1.5rem",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "1rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      gap: "1.2rem",
                      alignItems: "center",
                    }}
                  >
                    <SafeImage
                      src={venue.image}
                      alt={venue.name}
                      fallbackSport={venue.sports?.[0]}
                      style={{
                        width: "80px",
                        height: "80px",
                        borderRadius: "var(--radius-md)",
                        objectFit: "cover",
                      }}
                    />

                    <div>
                      <h4 style={{ fontSize: "1.2rem", margin: 0 }}>
                        {venue.name}
                      </h4>
                      <div
                        style={{
                          fontSize: "0.85rem",
                          color: "var(--text-muted)",
                          margin: "0.2rem 0 0.5rem 0",
                        }}
                      >
                        {venue.address} • Starting Price:{" "}
                        <strong>${venue.startingPrice}/hr</strong>
                      </div>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        {venue.sports.map((s) => (
                          <span
                            key={s}
                            className="badge badge-cyan"
                            style={{ fontSize: "0.65rem" }}
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "0.6rem" }}>
                    <button
                      type="button"
                      onClick={() => setSelectedFacilityForReview(venue)}
                      className="btn btn-secondary btn-sm"
                    >
                      <Eye size={14} /> Review Details & Photos
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        approveFacility(venue.id, "Approved by Admin")
                      }
                      className="btn btn-primary btn-sm"
                    >
                      <CheckCircle2 size={14} /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        rejectFacility(venue.id, "Information incomplete")
                      }
                      className="btn btn-outline-danger btn-sm"
                    >
                      <XCircle size={14} /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: REPORTS & MODERATION */}
      {activeAdminTab === "moderation" && (
        <div className="glass-panel" style={{ padding: "1.5rem" }}>
          <h3 style={{ fontSize: "1.3rem", marginBottom: "1.2rem" }}>
            Reports & Community Moderation
          </h3>

          <div
            style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            {reports.map((rep) => (
              <div
                key={rep.id}
                style={{
                  background: "rgba(18,11,40,0.6)",
                  padding: "1rem 1.2rem",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--border-color)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "1rem",
                }}
              >
                <div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.6rem",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "0.9rem",
                        fontWeight: 700,
                        color: "#fff",
                      }}
                    >
                      Target: {rep.targetName} ({rep.targetType})
                    </div>
                    <span
                      className={`badge ${rep.status === "Resolved" ? "badge-emerald" : "badge-purple"}`}
                    >
                      {rep.status || "Pending Review"}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: "0.82rem",
                      color: "var(--text-muted)",
                      marginTop: "0.2rem",
                    }}
                  >
                    Reported by: {rep.reporterName} • Date: {rep.date}
                  </div>
                  <div
                    style={{
                      fontSize: "0.88rem",
                      color: "#fca5a5",
                      marginTop: "0.4rem",
                    }}
                  >
                    "{rep.reason}"
                  </div>
                </div>

                {rep.status !== "Resolved" ? (
                  <button
                    type="button"
                    onClick={() => resolveReport(rep.id)}
                    className="btn btn-secondary btn-sm"
                  >
                    Mark Resolved
                  </button>
                ) : (
                  <span
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--accent-emerald)",
                      fontWeight: 600,
                      display: "flex",
                      alignItems: "center",
                      gap: "0.3rem",
                    }}
                  >
                    <CheckCircle2 size={14} /> Resolved
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FACILITY REVIEW INSPECTION MODAL */}
      {selectedFacilityForReview && (
        <div className="modal-overlay">
          <div
            className="modal-content animate-fade"
            style={{ maxWidth: "600px" }}
          >
            <button
              type="button"
              aria-label="Close"
              onClick={() => setSelectedFacilityForReview(null)}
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

            <h3 style={{ fontSize: "1.4rem", marginBottom: "0.4rem" }}>
              Review Facility: {selectedFacilityForReview.name}
            </h3>
            <p
              style={{
                fontSize: "0.85rem",
                color: "var(--text-muted)",
                marginBottom: "1.2rem",
              }}
            >
              {selectedFacilityForReview.address}
            </p>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: "0.6rem",
                marginBottom: "1.2rem",
              }}
            >
              {selectedFacilityForReview.photos?.map((photo, i) => (
                <SafeImage
                  key={`${photo}-${i}`}
                  src={photo}
                  alt={`${selectedFacilityForReview.name} photo ${i + 1}`}
                  fallbackSport={selectedFacilityForReview.sports?.[0]}
                  style={{
                    width: "100%",
                    height: "140px",
                    objectFit: "cover",
                    borderRadius: "var(--radius-md)",
                  }}
                />
              ))}
            </div>

            <p
              style={{
                fontSize: "0.9rem",
                color: "var(--text-muted)",
                lineHeight: 1.5,
                marginBottom: "1.2rem",
              }}
            >
              {selectedFacilityForReview.description}
            </p>

            <div className="form-group">
              <label className="form-label">
                Admin Approval / Rejection Comments
              </label>
              <textarea
                className="form-textarea"
                rows={2}
                placeholder="Optional comments sent to facility owner..."
                value={reviewComments}
                onChange={(e) => setReviewComments(e.target.value)}
              />
            </div>

            <div
              style={{ display: "flex", gap: "0.8rem", marginTop: "1.2rem" }}
            >
              <button
                type="button"
                onClick={() => handleReject(selectedFacilityForReview.id)}
                className="btn btn-outline-danger"
                style={{ flex: 1 }}
              >
                <XCircle size={16} /> Reject Registration
              </button>
              <button
                type="button"
                onClick={() => handleApprove(selectedFacilityForReview.id)}
                className="btn btn-primary"
                style={{ flex: 2 }}
              >
                <CheckCircle2 size={16} /> Approve & Publish Listing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
