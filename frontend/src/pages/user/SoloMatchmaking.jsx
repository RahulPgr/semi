import React, { useState } from "react";
import { SafeImage } from "../../components/SafeImage";
import { useApp } from "../../context/AppContext";
import { todayLocal } from "../../utils/dateUtils";
import {
  Users,
  Plus,
  Calendar,
  Clock,
  DollarSign,
  UserCheck,
} from "lucide-react";

export const SoloMatchmaking = ({ onOpenCreateModal, onNavigateTab }) => {
  const { openMatches, joinOpenMatch, currentUser, showToast } = useApp();

  const [sportFilter, setSportFilter] = useState("All");
  const [skillFilter, setSkillFilter] = useState("All");
  const [joiningId, setJoiningId] = useState(null);

  const filteredMatches = openMatches.filter((m) => {
    // Past and cancelled matches are not joinable; don't list them.
    if (!["Open", "Filled"].includes(m.status)) return false;
    if (m.date && m.date < todayLocal()) return false;
    const matchesSport =
      sportFilter === "All" ||
      (m.sport &&
        (m.sport.toLowerCase().trim() === sportFilter.toLowerCase().trim() ||
          m.sport.toLowerCase().includes(sportFilter.toLowerCase()) ||
          sportFilter.toLowerCase().includes(m.sport.toLowerCase())));
    const matchesSkill = skillFilter === "All" || m.skillLevel === skillFilter;
    return matchesSport && matchesSkill;
  });

  const handleJoinMatch = async (matchId) => {
    if (joiningId) return;
    if (!currentUser) {
      showToast("Please sign in to join open solo matches.", "info");
      if (onNavigateTab) onNavigateTab("auth");
      return;
    }
    setJoiningId(matchId);
    try {
      await joinOpenMatch(matchId);
    } catch (err) {
      showToast(err.message || "Failed to join match", "error");
    } finally {
      setJoiningId(null);
    }
  };

  return (
    <div
      className="container animate-fade"
      style={{ paddingTop: "2.5rem", paddingBottom: "4rem" }}
    >
      {/* Page Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "1rem",
          marginBottom: "2rem",
        }}
      >
        <div>
          <div className="badge badge-cyan" style={{ marginBottom: "0.4rem" }}>
            <Users size={14} /> Solo Player Matchmaking
          </div>
          <h1 style={{ fontSize: "2.2rem", margin: 0, fontWeight: 800 }}>
            Join an Open Game
          </h1>
          <p
            style={{
              color: "var(--text-muted)",
              fontSize: "0.9rem",
              marginTop: "0.3rem",
            }}
          >
            Find matches with open player slots in your area. RSVP & pay only
            your fraction of the court!
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCreateModal}
          className="btn btn-primary"
          style={{ padding: "0.85rem 1.4rem", fontWeight: 700 }}
        >
          <Plus size={18} /> Host Open Match
        </button>
      </div>

      {/* Filter Chips Bar */}
      <div
        className="glass-panel filter-bar"
        style={{
          padding: "1rem 1.4rem",
          marginBottom: "2rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: "0.6rem",
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <span
            style={{
              fontSize: "0.85rem",
              color: "var(--text-muted)",
              fontWeight: 600,
            }}
          >
            Filter Sport:
          </span>
          {[
            "All",
            "Cricket",
            "Football",
            "Pickleball",
            "Badminton",
            "Kabaddi",
          ].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSportFilter(s)}
              className={`btn btn-sm ${sportFilter === s ? "btn-accent" : "btn-secondary"}`}
              style={{ fontSize: "0.78rem" }}
            >
              {s}
            </button>
          ))}
        </div>

        <div
          className="filter-bar-group"
          style={{
            display: "flex",
            gap: "0.6rem",
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <span
            style={{
              fontSize: "0.85rem",
              color: "var(--text-muted)",
              fontWeight: 600,
            }}
          >
            Skill Level:
          </span>
          <select
            className="form-select"
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            style={{
              width: "auto",
              maxWidth: "100%",
              padding: "0.45rem 2rem 0.45rem 0.8rem",
            }}
          >
            <option value="All">All Skill Levels</option>
            <option value="Casual / Beginner">Casual / Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced / Competitive">
              Advanced / Competitive
            </option>
            <option value="Open to All">Open to All</option>
          </select>
        </div>
      </div>

      {/* Matches Grid */}
      {filteredMatches.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "4rem 1rem",
            background: "rgba(255,255,255,0.02)",
            borderRadius: "var(--radius-lg)",
          }}
        >
          <Users
            size={40}
            style={{ color: "var(--text-subtle)", marginBottom: "1rem" }}
          />
          <h3 style={{ fontSize: "1.2rem", color: "var(--text-muted)" }}>
            No open matches available for selected filters.
          </h3>
          <p
            style={{
              fontSize: "0.85rem",
              color: "var(--text-subtle)",
              margin: "0.5rem 0 1.5rem 0",
            }}
          >
            Be the first to create an open match for solo players to join!
          </p>
          <button
            type="button"
            onClick={onOpenCreateModal}
            className="btn btn-primary"
          >
            <Plus size={16} /> Host an Open Match Now
          </button>
        </div>
      ) : (
        <div className="grid-2">
          {filteredMatches.map((match) => {
            const isFullyBooked = match.filledSlots >= match.totalSlots;
            const isUserJoined = Boolean(
              currentUser &&
              (match.hostId === currentUser.id ||
                match.participants?.some((p) => p.userId === currentUser.id) ||
                match.players?.some((p) => p.userId === currentUser.id)),
            );
            const slotsPct = Math.min(
              100,
              (match.filledSlots / match.totalSlots) * 100,
            );

            return (
              <div
                key={match.id}
                className="glass-panel"
                style={{
                  padding: "1.5rem",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  {/* Host Info Header */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      marginBottom: "1rem",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.75rem",
                      }}
                    >
                      <SafeImage
                        src={match.hostAvatar}
                        alt={match.hostName}
                        fallbackName={match.hostName}
                        style={{
                          width: "42px",
                          height: "42px",
                          borderRadius: "50%",
                          objectFit: "cover",
                          border: "2px solid var(--accent-secondary)",
                        }}
                      />
                      <div>
                        <div
                          style={{
                            fontSize: "0.92rem",
                            fontWeight: 700,
                            color: "#fff",
                          }}
                        >
                          Hosted by {match.hostName}
                        </div>
                        <span
                          className="badge badge-purple"
                          style={{ fontSize: "0.65rem" }}
                        >
                          {match.skillLevel}
                        </span>
                      </div>
                    </div>

                    <span className="badge badge-emerald">{match.sport}</span>
                  </div>

                  {/* Venue Details */}
                  <h3
                    style={{
                      fontSize: "1.2rem",
                      marginBottom: "0.4rem",
                      fontWeight: 700,
                    }}
                  >
                    {match.venueName}
                  </h3>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "1rem",
                      color: "var(--text-muted)",
                      fontSize: "0.85rem",
                      marginBottom: "0.8rem",
                    }}
                  >
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.3rem",
                      }}
                    >
                      <Calendar
                        size={14}
                        style={{ color: "var(--accent-primary)" }}
                      />{" "}
                      {match.date}
                    </span>
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.3rem",
                      }}
                    >
                      <Clock
                        size={14}
                        style={{ color: "var(--accent-secondary)" }}
                      />{" "}
                      {match.timeSlot}
                    </span>
                  </div>

                  <p
                    style={{
                      fontSize: "0.88rem",
                      color: "var(--text-muted)",
                      lineHeight: 1.5,
                      marginBottom: "1.2rem",
                    }}
                  >
                    "{match.description}"
                  </p>

                  {/* Slot Progress Bar */}
                  <div style={{ marginBottom: "1.2rem" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "0.82rem",
                        marginBottom: "0.4rem",
                      }}
                    >
                      <span style={{ color: "var(--text-muted)" }}>
                        Player Slots
                      </span>
                      <span
                        style={{
                          fontWeight: 700,
                          color: isFullyBooked
                            ? "var(--accent-danger)"
                            : "var(--accent-light)",
                        }}
                      >
                        {match.filledSlots} of {match.totalSlots} Players Joined
                      </span>
                    </div>
                    <div
                      style={{
                        width: "100%",
                        height: "8px",
                        background: "rgba(255,255,255,0.06)",
                        borderRadius: "4px",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${slotsPct}%`,
                          height: "100%",
                          background: isFullyBooked
                            ? "var(--accent-danger)"
                            : "linear-gradient(90deg, #9bc53d, #2f8f89)",
                          borderRadius: "4px",
                          transition: "width 0.5s ease",
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Footer Pricing & RSVP button */}
                <div
                  style={{
                    borderTop: "1px solid var(--border-color)",
                    paddingTop: "1rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div>
                    <span
                      style={{
                        fontSize: "0.75rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      Your Share Price
                    </span>
                    <div
                      style={{
                        fontSize: "1.3rem",
                        fontWeight: 800,
                        color: "var(--accent-light)",
                      }}
                    >
                      ${Number(match.perPlayerPrice || 0).toFixed(2)}{" "}
                      <span
                        style={{
                          fontSize: "0.75rem",
                          fontWeight: 400,
                          color: "var(--text-muted)",
                        }}
                      >
                        / solo player
                      </span>
                    </div>
                  </div>

                  {isUserJoined ? (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled
                      style={{
                        color: "var(--accent-emerald)",
                        borderColor: "rgba(255, 77, 36, 0.4)",
                      }}
                    >
                      <UserCheck size={16} /> Joined & Paid
                    </button>
                  ) : isFullyBooked ? (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled
                    >
                      Match Full
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleJoinMatch(match.id)}
                      disabled={joiningId === match.id}
                      className="btn btn-accent btn-sm"
                      style={{ fontWeight: 700 }}
                    >
                      <DollarSign size={14} />{" "}
                      {joiningId === match.id ? "Joining..." : "RSVP & Pay $"}
                      {Number(match.perPlayerPrice || 0).toFixed(2)}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
