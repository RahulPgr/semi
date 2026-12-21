import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { todayLocal } from "../../utils/dateUtils";
import {
  Calendar,
  Clock,
  Share2,
  Users,
  Search,
  CheckCircle2,
  DollarSign,
  Sparkles,
} from "lucide-react";

export const MyBookings = () => {
  const {
    bookings,
    openMatches,
    currentUser,
    cancelBooking,
    setActiveSplitModalBooking,
  } = useApp();
  const [filterType, setFilterType] = useState("All");
  const [filterSport, setFilterSport] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const handleCancel = async (bookingId) => {
    if (cancellingId) return;
    setCancellingId(bookingId);
    try {
      await cancelBooking(bookingId);
    } finally {
      setCancellingId(null);
    }
  };

  const userBookings = bookings.filter(
    (b) =>
      b.userId === currentUser?.id ||
      (b.userEmail &&
        currentUser?.email &&
        b.userEmail.toLowerCase() === currentUser.email.toLowerCase()) ||
      b.participants?.some((p) => p.userId === currentUser?.id) ||
      b.splitPlayers?.some(
        (sp) => sp.email?.toLowerCase() === currentUser?.email?.toLowerCase(),
      ),
  );

  const soloMatchEntries = openMatches
    .filter(
      (match) =>
        match.hostId === currentUser?.id ||
        match.participants?.some((player) => player.userId === currentUser?.id),
    )
    .map((match) => ({
      id: `solo-${match.id}`,
      venueId: match.venueId,
      venueName: match.venueName,
      courtName: match.courtName,
      sport: match.sport,
      date: match.date,
      timeSlot: match.timeSlot,
      totalPrice: Number(match.perPlayerPrice || 0),
      status: match.status || "Open",
      bookingCategory: "Solo",
      isSoloMatch: true,
      isSplitPay: false,
      splitPlayers: [],
    }));
  const allUserEntries = [...userBookings, ...soloMatchEntries].sort((a, b) =>
    `${b.date || ""} ${b.timeSlot || ""}`.localeCompare(
      `${a.date || ""} ${a.timeSlot || ""}`,
    ),
  );

  // Compute Summary Statistics
  const totalBookingsCount = allUserEntries.length;
  const confirmedCount = allUserEntries.filter(
    (b) => b.status === "Confirmed",
  ).length;
  const soloMatchesCount = allUserEntries.filter(
    (b) =>
      b.isSoloMatch ||
      b.bookingCategory === "Solo" ||
      b.id?.startsWith("b_match_") ||
      b.id?.startsWith("b_join_") ||
      b.courtName?.toLowerCase().includes("solo"),
  ).length;
  const ownShareOf = (booking) => {
    if (!booking.isSplitPay || !booking.splitPlayers?.length) {
      return Number(booking.totalPrice) || 0;
    }
    const mine = booking.splitPlayers.find(
      (player) =>
        player.email?.toLowerCase() === currentUser?.email?.toLowerCase(),
    );
    return Number(
      mine?.share ??
        mine?.amount ??
        (Number(booking.totalPrice) || 0) / booking.splitPlayers.length,
    );
  };
  const totalSpent = userBookings
    .filter((b) => b.status !== "Cancelled")
    .reduce((sum, b) => sum + ownShareOf(b), 0);

  // Filter Bookings
  const filteredBookings = allUserEntries.filter((b) => {
    // 1. Type filter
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

    // 2. Sport filter
    if (filterSport !== "All") {
      const matchSport =
        b.sport && b.sport.toLowerCase().includes(filterSport.toLowerCase());
      if (!matchSport) return false;
    }

    // 3. Status filter
    if (filterStatus !== "All" && b.status !== filterStatus) return false;

    // 4. Search query
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchVenue = b.venueName?.toLowerCase().includes(q);
      const matchCourt = b.courtName?.toLowerCase().includes(q);
      const matchDate = b.date?.toLowerCase().includes(q);
      const matchSport = b.sport?.toLowerCase().includes(q);
      if (!matchVenue && !matchCourt && !matchDate && !matchSport) return false;
    }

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
        <div className="badge badge-indigo" style={{ marginBottom: "0.4rem" }}>
          <Sparkles size={14} /> Reservation Hub
        </div>
        <h1 style={{ fontSize: "2.3rem", margin: 0, fontWeight: 800 }}>
          My Court Bookings
        </h1>
        <p
          style={{
            color: "var(--text-muted)",
            fontSize: "0.92rem",
            marginTop: "0.3rem",
          }}
        >
          Organized dashboard for your court reservations, solo matchmaking
          games, and split-pay activity.
        </p>
      </div>

      {/* Summary Metrics Bar */}
      <div className="grid-4" style={{ marginBottom: "2rem" }}>
        <div
          className="glass-panel"
          style={{
            padding: "1.2rem 1.4rem",
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            borderLeft: "4px solid var(--accent-primary)",
          }}
        >
          <div
            style={{
              width: "46px",
              height: "46px",
              borderRadius: "12px",
              background: "rgba(124, 106, 174, 0.15)",
              color: "var(--accent-primary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Calendar size={22} />
          </div>
          <div>
            <span
              style={{
                fontSize: "0.78rem",
                color: "var(--text-muted)",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Total Bookings
            </span>
            <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#fff" }}>
              {totalBookingsCount}
            </div>
          </div>
        </div>

        <div
          className="glass-panel"
          style={{
            padding: "1.2rem 1.4rem",
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            borderLeft: "4px solid var(--accent-emerald)",
          }}
        >
          <div
            style={{
              width: "46px",
              height: "46px",
              borderRadius: "12px",
              background: "rgba(255, 77, 36, 0.15)",
              color: "var(--accent-emerald)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CheckCircle2 size={22} />
          </div>
          <div>
            <span
              style={{
                fontSize: "0.78rem",
                color: "var(--text-muted)",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Confirmed Active
            </span>
            <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#fff" }}>
              {confirmedCount}
            </div>
          </div>
        </div>

        <div
          className="glass-panel"
          style={{
            padding: "1.2rem 1.4rem",
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            borderLeft: "4px solid var(--accent-cyan)",
          }}
        >
          <div
            style={{
              width: "46px",
              height: "46px",
              borderRadius: "12px",
              background: "rgba(6, 182, 212, 0.15)",
              color: "var(--accent-cyan)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Users size={22} />
          </div>
          <div>
            <span
              style={{
                fontSize: "0.78rem",
                color: "var(--text-muted)",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Solo Matches
            </span>
            <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#fff" }}>
              {soloMatchesCount}
            </div>
          </div>
        </div>

        <div
          className="glass-panel"
          style={{
            padding: "1.2rem 1.4rem",
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            borderLeft: "4px solid var(--accent-warning)",
          }}
        >
          <div
            style={{
              width: "46px",
              height: "46px",
              borderRadius: "12px",
              background: "rgba(245, 158, 11, 0.15)",
              color: "var(--accent-warning)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <DollarSign size={22} />
          </div>
          <div>
            <span
              style={{
                fontSize: "0.78rem",
                color: "var(--text-muted)",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Total Investment
            </span>
            <div
              style={{
                fontSize: "1.5rem",
                fontWeight: 800,
                color: "var(--accent-mint)",
              }}
            >
              ${totalSpent.toFixed(2)}
            </div>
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
          {/* Top Row: Search & Type Tabs */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "1rem",
            }}
          >
            {/* Type Selector Segment */}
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
                    padding: "0.5rem 1rem",
                    fontWeight: filterType === t.label ? 700 : 500,
                    borderRadius: "20px",
                  }}
                >
                  <span>{t.icon}</span> {t.label}
                </button>
              ))}
            </div>

            {/* Search Input */}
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
                placeholder="Search venue, court, date..."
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
            {/* Sport Chips */}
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

            {/* Status Chips */}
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

      {/* Bookings Display Grid */}
      {filteredBookings.length === 0 ? (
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
            No bookings match your current criteria.
          </h3>
          <p
            style={{
              fontSize: "0.85rem",
              color: "var(--text-subtle)",
              marginTop: "0.4rem",
            }}
          >
            Try resetting your filters or search terms.
          </p>
        </div>
      ) : (
        <div
          style={{ display: "flex", flexDirection: "column", gap: "1.2rem" }}
        >
          {filteredBookings.map((booking) => {
            const isFuture =
              booking.status === "Confirmed" && booking.date >= todayLocal();
            const isSolo = Boolean(
              booking.isSoloMatch ||
              booking.bookingCategory === "Solo" ||
              booking.id?.startsWith("b_match_") ||
              booking.id?.startsWith("b_join_") ||
              booking.courtName?.toLowerCase().includes("solo"),
            );
            const pendingSplitCount =
              booking.splitPlayers?.filter((p) => p.status !== "Paid").length ||
              0;

            const cardAccentColor = isSolo
              ? "#2f8f89"
              : booking.isSplitPay
                ? "#7c6aae"
                : "#9bc53d";

            return (
              <div
                key={booking.id}
                className="glass-panel"
                style={{
                  padding: "1.5rem",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "1.5rem",
                  borderLeft: `5px solid ${cardAccentColor}`,
                  transition: "all 0.25s ease",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    gap: "1.2rem",
                    alignItems: "center",
                  }}
                >
                  {/* Sport Emoji Avatar Box */}
                  <div
                    style={{
                      width: "58px",
                      height: "58px",
                      borderRadius: "16px",
                      background: `rgba(${isSolo ? "6, 182, 212" : booking.isSplitPay ? "168, 85, 247" : "16, 185, 129"}, 0.15)`,
                      border: `1px solid rgba(${isSolo ? "6, 182, 212" : booking.isSplitPay ? "168, 85, 247" : "16, 185, 129"}, 0.3)`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "1.7rem",
                    }}
                  >
                    {getSportEmoji(booking.sport)}
                  </div>

                  <div>
                    {/* Header Badges Line */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.6rem",
                        marginBottom: "0.4rem",
                        flexWrap: "wrap",
                      }}
                    >
                      <h3
                        style={{
                          fontSize: "1.25rem",
                          margin: 0,
                          fontWeight: 800,
                        }}
                      >
                        {booking.venueName}
                      </h3>

                      {/* Status Badge */}
                      <span
                        className={`badge ${
                          booking.status === "Confirmed"
                            ? "badge-emerald"
                            : booking.status === "Cancelled"
                              ? "badge-danger"
                              : "badge-purple"
                        }`}
                      >
                        {booking.status}
                      </span>

                      {/* Category Badge */}
                      {isSolo ? (
                        <span
                          className="badge badge-cyan"
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.3rem",
                          }}
                        >
                          <Users size={12} /> Solo Match
                        </span>
                      ) : booking.isSplitPay ? (
                        <span
                          className="badge badge-purple"
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.3rem",
                          }}
                        >
                          <Share2 size={12} /> Split-Pay
                        </span>
                      ) : (
                        <span
                          className="badge"
                          style={{
                            background: "rgba(255,255,255,0.08)",
                            color: "var(--text-muted)",
                          }}
                        >
                          Direct Booking
                        </span>
                      )}

                      {/* Sport Badge */}
                      <span
                        className="badge"
                        style={{
                          background: "rgba(255,255,255,0.06)",
                          color: "var(--text-light)",
                        }}
                      >
                        {booking.sport}
                      </span>
                    </div>

                    {/* Meta line */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "1rem",
                        color: "var(--text-muted)",
                        fontSize: "0.88rem",
                        flexWrap: "wrap",
                      }}
                    >
                      <span>
                        <strong>Court:</strong> {booking.courtName}
                      </span>
                      <span>•</span>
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
                      <span>•</span>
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

                    {/* Split Pay info line */}
                    {booking.isSplitPay && (
                      <div
                        style={{
                          marginTop: "0.6rem",
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                          fontSize: "0.8rem",
                          color: "#6fc7c1",
                        }}
                      >
                        <Share2 size={14} /> Split-Pay Active (
                        {booking.splitPlayers?.length || 0} people, $
                        {ownShareOf(booking).toFixed(2)} total)
                        {pendingSplitCount > 0 && (
                          <span style={{ color: "#e8a33d", fontWeight: 600 }}>
                            • {pendingSplitCount} Pending Share Link(s)
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Pricing & Actions */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "1.2rem",
                  }}
                >
                  <div style={{ textAlign: "right" }}>
                    <span
                      style={{
                        fontSize: "0.75rem",
                        color: "var(--text-muted)",
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                      }}
                    >
                      {isSolo
                        ? "Your Solo Share"
                        : booking.isSplitPay
                          ? `Your share (1 of ${booking.splitPlayers?.length || 1})`
                          : "Total Amount"}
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

                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    {booking.isSplitPay && booking.status === "Confirmed" && (
                      <button
                        type="button"
                        onClick={() => setActiveSplitModalBooking(booking)}
                        className="btn btn-accent btn-sm"
                        style={{ fontWeight: 700 }}
                      >
                        <Share2 size={14} /> Split-Pay Hub
                      </button>
                    )}

                    {isFuture && (
                      <button
                        type="button"
                        onClick={() => handleCancel(booking.id)}
                        disabled={cancellingId === booking.id}
                        className="btn btn-outline-danger btn-sm"
                      >
                        {cancellingId === booking.id
                          ? "Cancelling..."
                          : "Cancel"}
                      </button>
                    )}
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
