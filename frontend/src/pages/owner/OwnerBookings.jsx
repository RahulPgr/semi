import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import {
  Calendar,
  Clock,
  User,
  CheckCircle2,
  Search,
  DollarSign,
  Users,
  Share2,
  Store,
  Sparkles,
  TrendingUp,
} from "lucide-react";

export const OwnerBookings = () => {
  const { bookings, venues, currentUser } = useApp();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("All");
  const [filterSport, setFilterSport] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");

  const ownerVenueIds = venues
    .filter(
      (v) =>
        v.ownerId === currentUser?.id ||
        v.ownerId === "u2" ||
        currentUser?.role === "Admin" ||
        currentUser?.role === "Facility Owner",
    )
    .map((v) => v.id);

  const ownerBookingsList = bookings.filter(
    (b) =>
      ownerVenueIds.includes(b.venueId) ||
      currentUser?.role === "Admin" ||
      currentUser?.role === "Facility Owner",
  );

  // Statistics
  const totalRevenue = ownerBookingsList
    .filter((b) => b.status !== "Cancelled")
    .reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);
  const totalBookingsCount = ownerBookingsList.length;
  const soloCount = ownerBookingsList.filter(
    (b) =>
      b.isSoloMatch ||
      b.bookingCategory === "Solo" ||
      b.id?.startsWith("b_match_") ||
      b.id?.startsWith("b_join_") ||
      b.courtName?.toLowerCase().includes("solo"),
  ).length;
  const avgOrderValue =
    totalBookingsCount > 0 ? totalRevenue / totalBookingsCount : 0;

  // Filter List
  const filtered = ownerBookingsList.filter((b) => {
    // 1. Search filter
    const matchesSearch =
      b.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.userEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.venueName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.courtName?.toLowerCase().includes(searchTerm.toLowerCase());
    if (searchTerm.trim() && !matchesSearch) return false;

    // 2. Type filter
    const isSolo = Boolean(
      b.isSoloMatch ||
      b.bookingCategory === "Solo" ||
      b.id?.startsWith("b_match_") ||
      b.id?.startsWith("b_join_") ||
      b.courtName?.toLowerCase().includes("solo"),
    );
    const isSplit = Boolean(b.isSplitPay || b.bookingCategory === "Split-Pay");
    const isStandard = !isSolo && !isSplit;

    if (filterType === "Solo Matches" && !isSolo) return false;
    if (filterType === "Split-Pay" && !isSplit) return false;
    if (filterType === "Standard" && !isStandard) return false;

    // 3. Sport filter
    if (filterSport !== "All") {
      const matchSport =
        b.sport && b.sport.toLowerCase().includes(filterSport.toLowerCase());
      if (!matchSport) return false;
    }

    // 4. Status filter
    if (filterStatus !== "All" && b.status !== filterStatus) return false;

    return true;
  });

  const getSportEmoji = (sport) => {
    switch (sport?.toLowerCase()) {
      case "cricket":
        return "🏏";
      case "football":
        return "⚽";
      case "pickleball":
        return "🏓";
      case "badminton":
        return "🏸";
      case "kabaddi":
        return "🤼";
      default:
        return "🏆";
    }
  };

  return (
    <div
      className="container animate-fade"
      style={{ paddingTop: "2.5rem", paddingBottom: "4rem" }}
    >
      {/* Page Header */}
      <div style={{ marginBottom: "2rem" }}>
        <div className="badge badge-emerald" style={{ marginBottom: "0.4rem" }}>
          <Store size={14} /> Owner Operations
        </div>
        <h1 style={{ fontSize: "2.3rem", margin: 0, fontWeight: 800 }}>
          Facility Customer Bookings
        </h1>
        <p
          style={{
            color: "var(--text-muted)",
            fontSize: "0.92rem",
            marginTop: "0.3rem",
          }}
        >
          Real-time reservation ledger for your sports arenas, courts, and
          matchmaking slots.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid-4" style={{ marginBottom: "2rem" }}>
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
            Facility Gross Revenue
          </div>
          <div
            style={{
              fontSize: "1.5rem",
              fontWeight: 800,
              color: "var(--accent-mint)",
            }}
          >
            ${totalRevenue.toFixed(2)}
          </div>
        </div>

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
            Total Reservations
          </div>
          <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#fff" }}>
            {totalBookingsCount}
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
            Solo Matchmaking Slots
          </div>
          <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#fff" }}>
            {soloCount}
          </div>
        </div>

        <div
          className="glass-panel"
          style={{
            padding: "1.2rem 1.4rem",
            borderLeft: "4px solid var(--accent-warning)",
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
            Avg Booking Value
          </div>
          <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#fff" }}>
            ${avgOrderValue.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Control Toolbar */}
      <div
        className="glass-panel"
        style={{ padding: "1.4rem", marginBottom: "2rem" }}
      >
        <div
          style={{ display: "flex", flexDirection: "column", gap: "1.2rem" }}
        >
          {/* Top Row: Type Pills & Search */}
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
              {[
                { label: "All", icon: "📊" },
                { label: "Solo Matches", icon: "👥" },
                { label: "Split-Pay", icon: "🔗" },
                { label: "Standard", icon: "🏟️" },
              ].map((t) => (
                <button
                  key={t.label}
                  type="button"
                  onClick={() => setFilterType(t.label)}
                  className={`btn btn-sm ${filterType === t.label ? "btn-primary" : "btn-secondary"}`}
                  style={{
                    fontSize: "0.82rem",
                    padding: "0.45rem 0.9rem",
                    borderRadius: "20px",
                  }}
                >
                  <span>{t.icon}</span> {t.label}
                </button>
              ))}
            </div>

            <div style={{ position: "relative", minWidth: "260px" }}>
              <Search
                size={16}
                style={{
                  position: "absolute",
                  left: "0.9rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--text-muted)",
                }}
              />
              <input
                type="text"
                className="form-input"
                placeholder="Search customer, court, venue..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  paddingLeft: "2.5rem",
                  fontSize: "0.85rem",
                  padding: "0.5rem 0.8rem 0.5rem 2.4rem",
                }}
              />
            </div>
          </div>

          {/* Bottom Row: Sport Chips & Status Chips */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "1rem",
              borderTop: "1px solid rgba(255,255,255,0.06)",
              paddingTop: "1rem",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                flexWrap: "wrap",
              }}
            >
              <span
                style={{
                  fontSize: "0.8rem",
                  color: "var(--text-muted)",
                  fontWeight: 700,
                }}
              >
                Sport:
              </span>
              {[
                "All",
                "Cricket",
                "Football",
                "Pickleball",
                "Badminton",
                "Kabaddi",
              ].map((sport) => (
                <button
                  key={sport}
                  type="button"
                  onClick={() => setFilterSport(sport)}
                  className={`btn btn-sm ${filterSport === sport ? "btn-accent" : "btn-secondary"}`}
                  style={{
                    fontSize: "0.78rem",
                    padding: "0.35rem 0.75rem",
                    borderRadius: "16px",
                  }}
                >
                  {sport !== "All" && <span>{getSportEmoji(sport)}</span>}{" "}
                  {sport}
                </button>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.4rem",
                flexWrap: "wrap",
              }}
            >
              <span
                style={{
                  fontSize: "0.8rem",
                  color: "var(--text-muted)",
                  fontWeight: 700,
                }}
              >
                Status:
              </span>
              {["All", "Confirmed", "Completed", "Cancelled"].map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFilterStatus(status)}
                  className={`btn btn-sm ${filterStatus === status ? "btn-emerald" : "btn-secondary"}`}
                  style={{
                    fontSize: "0.78rem",
                    padding: "0.35rem 0.75rem",
                    borderRadius: "16px",
                  }}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bookings Display List */}
      {filtered.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "4rem 1rem",
            background: "rgba(255,255,255,0.02)",
            borderRadius: "var(--radius-lg)",
          }}
        >
          <Calendar
            size={44}
            style={{ color: "var(--text-subtle)", marginBottom: "1rem" }}
          />
          <h3 style={{ fontSize: "1.25rem", color: "var(--text-muted)" }}>
            No customer bookings recorded under selected filters.
          </h3>
        </div>
      ) : (
        <div
          style={{ display: "flex", flexDirection: "column", gap: "1.2rem" }}
        >
          {filtered.map((booking) => {
            const isSolo = Boolean(
              booking.isSoloMatch ||
              booking.bookingCategory === "Solo" ||
              booking.id?.startsWith("b_match_") ||
              booking.id?.startsWith("b_join_") ||
              booking.courtName?.toLowerCase().includes("solo"),
            );
            const cardAccentColor = isSolo
              ? "#06b6d4"
              : booking.isSplitPay
                ? "#a855f7"
                : "#10b981";

            return (
              <div
                key={booking.id}
                className="glass-panel"
                style={{
                  padding: "1.4rem 1.6rem",
                  display: "flex",
                  justify: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "1.4rem",
                  borderLeft: `5px solid ${cardAccentColor}`,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    gap: "1.2rem",
                    alignItems: "center",
                  }}
                >
                  {/* Avatar Icon */}
                  <div
                    style={{
                      width: "54px",
                      height: "54px",
                      borderRadius: "50%",
                      background: "rgba(6, 182, 212, 0.15)",
                      border: "1px solid rgba(6, 182, 212, 0.3)",
                      color: "var(--accent-secondary)",
                      display: "flex",
                      alignItems: "center",
                      justify: "center",
                    }}
                  >
                    <User size={24} />
                  </div>

                  <div>
                    {/* Customer & Badges Line */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.6rem",
                        marginBottom: "0.3rem",
                        flexWrap: "wrap",
                      }}
                    >
                      <h4
                        style={{
                          fontSize: "1.15rem",
                          margin: 0,
                          fontWeight: 700,
                        }}
                      >
                        {booking.userName}
                      </h4>
                      <span
                        style={{
                          fontSize: "0.8rem",
                          color: "var(--text-muted)",
                        }}
                      >
                        ({booking.userEmail})
                      </span>

                      <span
                        className={`badge ${
                          booking.status === "Confirmed"
                            ? "badge-emerald"
                            : booking.status === "Completed"
                              ? "badge-cyan"
                              : "badge-danger"
                        }`}
                        style={{ fontSize: "0.7rem" }}
                      >
                        {booking.status}
                      </span>

                      {isSolo ? (
                        <span
                          className="badge badge-cyan"
                          style={{
                            fontSize: "0.7rem",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.2rem",
                          }}
                        >
                          <Users size={12} /> Solo Match
                        </span>
                      ) : booking.isSplitPay ? (
                        <span
                          className="badge badge-purple"
                          style={{
                            fontSize: "0.7rem",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.2rem",
                          }}
                        >
                          <Share2 size={12} /> Split-Pay
                        </span>
                      ) : (
                        <span
                          className="badge"
                          style={{
                            fontSize: "0.7rem",
                            background: "rgba(255,255,255,0.08)",
                            color: "var(--text-muted)",
                          }}
                        >
                          Direct Booking
                        </span>
                      )}
                    </div>

                    {/* Venue & Court Details */}
                    <div
                      style={{
                        fontSize: "0.88rem",
                        color: "var(--text-muted)",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.8rem",
                        flexWrap: "wrap",
                      }}
                    >
                      <span>
                        <strong>Venue:</strong> {booking.venueName}
                      </span>
                      <span>•</span>
                      <span>
                        <strong>Court:</strong> {booking.courtName} (
                        {booking.sport} {getSportEmoji(booking.sport)})
                      </span>
                    </div>
                  </div>
                </div>

                {/* Date & Pricing Details */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "1.8rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.2rem",
                      fontSize: "0.85rem",
                      color: "var(--text-muted)",
                    }}
                  >
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.35rem",
                      }}
                    >
                      <Calendar
                        size={14}
                        style={{ color: "var(--accent-primary)" }}
                      />{" "}
                      {booking.date}
                    </span>
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.35rem",
                      }}
                    >
                      <Clock
                        size={14}
                        style={{ color: "var(--accent-secondary)" }}
                      />{" "}
                      {booking.timeSlot}
                    </span>
                  </div>

                  <div style={{ textAlign: "right" }}>
                    <span
                      style={{
                        fontSize: "0.72rem",
                        color: "var(--text-muted)",
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                      }}
                    >
                      Booking Amount
                    </span>
                    <div
                      style={{
                        fontSize: "1.45rem",
                        fontWeight: 800,
                        color: "var(--accent-mint)",
                      }}
                    >
                      ${Number(booking.totalPrice || 0).toFixed(2)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
