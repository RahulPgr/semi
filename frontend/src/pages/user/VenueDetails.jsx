import React, { useState } from "react";
import { SafeImage } from "../../components/SafeImage";
import { useApp } from "../../context/AppContext";
import {
  addDaysLocal,
  isPastLocalDate,
  todayLocal,
} from "../../utils/dateUtils";
import {
  MapPin,
  Star,
  Clock,
  CheckCircle2,
  Calendar,
  CreditCard,
  Share2,
  Plus,
  Trash2,
  ArrowLeft,
  X,
} from "lucide-react";

export const VenueDetails = ({ venueId, onBack, onNavigateTab }) => {
  const {
    venues,
    courts,
    bookings,
    addBooking,
    setActiveSplitModalBooking,
    showToast,
    currentUser,
  } = useApp();

  const [selectedCourtId, setSelectedCourtId] = useState("");
  const [selectedDate, setSelectedDate] = useState(() => todayLocal());
  const [selectedSlot, setSelectedSlot] = useState("18:00 - 19:00");
  const [activePhotoModalIndex, setActivePhotoModalIndex] = useState(null);
  const [isSplitPayEnabled, setIsSplitPayEnabled] = useState(false);
  const [teammates, setTeammates] = useState([]);
  const [newEmail, setNewEmail] = useState("");
  const [isBooking, setIsBooking] = useState(false);

  const venue = venues.find((item) => item.id === venueId);
  // Only real courts are bookable. A synthetic fallback court let users
  // "book" courts that do not exist at newly approved venues.
  const effectiveCourts = courts.filter((court) => court.venueId === venueId);
  const activeCourt =
    effectiveCourts.find((court) => court.id === selectedCourtId) ||
    effectiveCourts[0] ||
    null;
  const pricePerHour = Number(
    activeCourt?.pricePerHour ?? venue?.startingPrice ?? 30,
  );
  const timeSlots = [
    "06:00 - 07:00",
    "07:00 - 08:00",
    "08:00 - 09:00",
    "17:00 - 18:00",
    "18:00 - 19:00",
    "19:00 - 20:00",
    "20:00 - 21:00",
    "21:00 - 22:00",
  ];
  const slotRange = (value) => {
    const match = /^(\d{2}):(\d{2}) - (\d{2}):(\d{2})$/.exec(value || "");
    return match
      ? {
          start: Number(match[1]) * 60 + Number(match[2]),
          end: Number(match[3]) * 60 + Number(match[4]),
        }
      : null;
  };
  const overlaps = (a, b) => {
    const left = slotRange(a);
    const right = slotRange(b);
    return left && right && left.start < right.end && right.start < left.end;
  };
  // Overlap-aware: an 18:30 - 19:30 booking must block both hourly
  // slots it touches, not only an exact string match.
  const bookedSlots = timeSlots.filter((slot) =>
    bookings.some(
      (booking) =>
        booking.venueId === venueId &&
        booking.courtName === (activeCourt?.name || "") &&
        booking.date === selectedDate &&
        booking.status !== "Cancelled" &&
        overlaps(booking.timeSlot, slot),
    ),
  );
  const blockedSlots = timeSlots.filter((slot) =>
    (activeCourt?.blockedSlots || []).some((blocked) =>
      overlaps(blocked, slot),
    ),
  );
  const unavailableSlots = new Set([...bookedSlots, ...blockedSlots]);
  const effectiveSelectedSlot = unavailableSlots.has(selectedSlot)
    ? timeSlots.find((slot) => !unavailableSlots.has(slot)) || ""
    : selectedSlot;

  if (!venue) {
    return (
      <div
        className="container animate-fade"
        style={{
          paddingTop: "4rem",
          paddingBottom: "4rem",
          textAlign: "center",
        }}
      >
        <div
          className="glass-panel"
          style={{ maxWidth: "480px", margin: "0 auto", padding: "2.5rem" }}
        >
          <h2 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>
            Venue Unavailable
          </h2>
          <p
            style={{
              color: "var(--text-muted)",
              fontSize: "0.9rem",
              marginBottom: "1.5rem",
            }}
          >
            The venue you are attempting to view is not currently listed or has
            been modified.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="btn btn-primary"
            style={{ padding: "0.75rem 1.5rem", fontWeight: 700 }}
          >
            Return to Venues Directory
          </button>
        </div>
      </div>
    );
  }

  const handleAddTeammate = () => {
    const email = newEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast("Please enter a valid teammate email address.", "error");
      return;
    }
    if (currentUser?.email && email === currentUser.email.toLowerCase()) {
      showToast("You are the host — add a teammate's email instead.", "error");
      return;
    }
    if (teammates.some((tm) => tm.toLowerCase() === email)) {
      showToast("That teammate is already added.", "error");
      return;
    }
    if (teammates.length >= 20) {
      showToast("Split-pay supports at most 20 teammates.", "error");
      return;
    }
    setTeammates((prev) => [...prev, email]);
    setNewEmail("");
  };

  const handleRemoveTeammate = (index) => {
    setTeammates((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleConfirmBooking = async () => {
    if (isBooking) return;
    if (!activeCourt) {
      showToast(
        "This venue has no bookable courts yet. Please check back soon.",
        "error",
      );
      return;
    }
    if (isSplitPayEnabled && teammates.length === 0) {
      showToast(
        "Add at least one split-pay teammate, or turn split-pay off.",
        "error",
      );
      return;
    }
    if (!currentUser) {
      showToast("Please sign in to complete your court booking.", "error");
      onNavigateTab("auth");
      return;
    }

    if (!selectedDate || isPastLocalDate(selectedDate)) {
      showToast("Please choose today or a future date.", "error");
      return;
    }

    if (!effectiveSelectedSlot) {
      showToast("Please select an available time slot.", "error");
      return;
    }

    if (bookedSlots.includes(effectiveSelectedSlot)) {
      showToast(
        "This time slot has already been acquired by another user. Please choose a different slot.",
        "error",
      );
      return;
    }

    setIsBooking(true);
    try {
      const created = await addBooking({
        venueId: venue.id,
        venueName: venue.name,
        courtId: activeCourt.id,
        courtName: activeCourt.name,
        sport: activeCourt.sport,
        date: selectedDate,
        timeSlot: effectiveSelectedSlot,
        totalPrice: pricePerHour,
        splitPay: isSplitPayEnabled,
        splitEmails: isSplitPayEnabled ? teammates : [],
      });

      if (isSplitPayEnabled) {
        setActiveSplitModalBooking(created);
      }

      onNavigateTab("bookings");
    } catch (err) {
      showToast(err.message || "Failed to complete booking", "error");
    } finally {
      setIsBooking(false);
    }
  };

  const perPersonShare = isSplitPayEnabled
    ? (pricePerHour / (teammates.length + 1)).toFixed(2)
    : pricePerHour.toFixed(2);

  return (
    <div
      className="container animate-fade"
      style={{ paddingTop: "2rem", paddingBottom: "4rem" }}
    >
      <button
        type="button"
        onClick={onBack}
        className="btn btn-secondary btn-sm"
        style={{ marginBottom: "1.5rem" }}
      >
        <ArrowLeft size={16} /> Back to Venues
      </button>

      {/* Header Banner */}
      <div
        className="glass-panel"
        style={{ padding: "2rem", marginBottom: "2rem" }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <div>
            <div
              style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem" }}
            >
              {(venue.sports || []).map((s) => (
                <span key={s} className="badge badge-emerald">
                  {s}
                </span>
              ))}
            </div>
            <h1
              style={{
                fontSize: "2.4rem",
                marginBottom: "0.5rem",
                fontWeight: 800,
              }}
            >
              {venue.name}
            </h1>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "1rem",
                color: "var(--text-muted)",
                fontSize: "0.9rem",
                flexWrap: "wrap",
              }}
            >
              <span
                style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}
              >
                <MapPin size={16} style={{ color: "var(--accent-primary)" }} />{" "}
                {venue.address}
              </span>
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.3rem",
                  color: "#e8a33d",
                }}
              >
                <Star size={16} fill="#e8a33d" /> {venue.rating} (
                {venue.reviewsCount} reviews)
              </span>
              <span
                style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}
              >
                <Clock size={16} style={{ color: "var(--accent-cyan)" }} />{" "}
                {venue.operatingHours}
              </span>
            </div>
          </div>

          <div style={{ textAlign: "right" }}>
            <span style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
              Court Rate
            </span>
            <div
              style={{
                fontSize: "2rem",
                fontWeight: 800,
                color: "var(--accent-mint)",
              }}
            >
              ${pricePerHour}{" "}
              <span
                style={{
                  fontSize: "0.9rem",
                  color: "var(--text-muted)",
                  fontWeight: 400,
                }}
              >
                / hour
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Details & Photos + Booking Matrix */}
      <div
        className="grid-3 venue-layout"
        style={{ gridTemplateColumns: "2fr 1fr" }}
      >
        {/* Left Column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
          {/* Photo Gallery Grid */}
          <div className="glass-panel" style={{ padding: "1.2rem" }}>
            <h3 style={{ fontSize: "1.1rem", marginBottom: "1rem" }}>
              Photo Gallery (Click to Expand)
            </h3>
            <div className="venue-gallery-grid">
              {(venue.photos || [venue.image]).map((p, idx) => (
                <button
                  key={`${p}-${idx}`}
                  type="button"
                  className="venue-photo-button"
                  aria-label={`Enlarge ${venue.name} photo ${idx + 1}`}
                  onClick={() => setActivePhotoModalIndex(idx)}
                  style={{
                    padding: 0,
                    border: 0,
                    borderRadius: "var(--radius-md)",
                    background: "transparent",
                    cursor: "zoom-in",
                    overflow: "hidden",
                  }}
                >
                  <SafeImage
                    src={p}
                    alt={`${venue.name} photo ${idx + 1}`}
                    fallbackSport={venue.sports?.[0]}
                    loading="eager"
                    style={{
                      width: "100%",
                      height: "140px",
                      display: "block",
                      objectFit: "cover",
                      borderRadius: "var(--radius-md)",
                      cursor: "pointer",
                      transition: "transform 0.2s ease",
                      background: "#161616",
                    }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Description & Amenities */}
          <div className="glass-panel" style={{ padding: "1.5rem" }}>
            <h3 style={{ fontSize: "1.1rem", marginBottom: "0.8rem" }}>
              About this Venue
            </h3>
            <p
              style={{
                color: "var(--text-muted)",
                fontSize: "0.95rem",
                lineHeight: 1.6,
                marginBottom: "1.5rem",
              }}
            >
              {venue.description}
            </p>

            <h3
              style={{
                fontSize: "1.1rem",
                marginBottom: "0.8rem",
                marginTop: "1.5rem",
              }}
            >
              Amenities Offered
            </h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: "0.8rem",
                marginBottom: "1.5rem",
              }}
            >
              {(venue.amenities || []).map((item) => (
                <div
                  key={item}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    fontSize: "0.88rem",
                    color: "#fff",
                  }}
                >
                  <CheckCircle2
                    size={16}
                    style={{ color: "var(--accent-emerald)" }}
                  />{" "}
                  {item}
                </div>
              ))}
            </div>

            {/* Customer Reviews Section */}
            <div
              style={{
                borderTop: "1px solid var(--border-color)",
                paddingTop: "1.5rem",
                marginTop: "1.5rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "1rem",
                }}
              >
                <h3
                  style={{
                    fontSize: "1.1rem",
                    margin: 0,
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  <Star size={18} fill="#e8a33d" style={{ color: "#e8a33d" }} />{" "}
                  Customer Reviews ({venue.reviewsCount || 88})
                </h3>
                <span
                  style={{
                    fontSize: "0.9rem",
                    fontWeight: 800,
                    color: "#e8a33d",
                  }}
                >
                  {venue.rating || 4.8} / 5.0 Overall Rating
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.8rem",
                }}
              >
                {[
                  {
                    name: "Marcus Vance",
                    rating: 5,
                    date: "2026-09-15",
                    text: "State-of-the-art court surface, automated equipment, and flawless LED lighting! Best venue experience in the city.",
                  },
                  {
                    name: "Jordan Smith",
                    rating: 5,
                    date: "2026-09-10",
                    text: "Super easy split-pay booking process and friendly staff. Parking was convenient.",
                  },
                ].map((rev, idx) => (
                  <div
                    key={idx}
                    style={{
                      background: "rgba(10, 10, 10, 0.6)",
                      padding: "0.9rem 1rem",
                      borderRadius: "var(--radius-md)",
                      border: "1px solid var(--border-color)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "0.3rem",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "0.88rem",
                          fontWeight: 700,
                          color: "#fff",
                        }}
                      >
                        {rev.name}
                      </span>
                      <span
                        style={{
                          fontSize: "0.78rem",
                          color: "var(--text-muted)",
                        }}
                      >
                        {rev.date}
                      </span>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: "0.2rem",
                        marginBottom: "0.4rem",
                        color: "#e8a33d",
                      }}
                    >
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} size={13} fill="#e8a33d" />
                      ))}
                    </div>
                    <p
                      style={{
                        fontSize: "0.84rem",
                        color: "var(--text-muted)",
                        margin: 0,
                      }}
                    >
                      "{rev.text}"
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Court Booking Matrix */}
        <div
          className="glass-panel"
          style={{ padding: "1.5rem", height: "fit-content" }}
        >
          <h3
            style={{
              fontSize: "1.25rem",
              marginBottom: "1.2rem",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <Calendar size={20} style={{ color: "var(--accent-primary)" }} />{" "}
            Book a Court
          </h3>

          <div className="form-group">
            <label className="form-label">Select Court</label>
            <select
              className="form-select"
              value={activeCourt?.id || ""}
              onChange={(e) => setSelectedCourtId(e.target.value)}
              disabled={effectiveCourts.length === 0}
            >
              {effectiveCourts.length === 0 && (
                <option value="">No courts available yet</option>
              )}
              {effectiveCourts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} (${c.pricePerHour}/hr)
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Booking Date</label>
            <input
              type="date"
              className="form-input"
              value={selectedDate}
              min={todayLocal()}
              max={addDaysLocal(365)}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>

          {/* TIME SLOTS MATRIX WITH SLOT COLLISION / DOUBLE BOOKING PREVENTION */}
          <div className="form-group">
            <label
              className="form-label"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span>Select Available Time Slot</span>
              <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                🔴 Booked | 🟡 Maint | 🟢 Available
              </span>
            </label>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: "0.6rem",
              }}
            >
              {timeSlots.map((slot) => {
                const isBlocked = blockedSlots.includes(slot);
                const isBooked = bookedSlots.includes(slot);
                const isSelected = effectiveSelectedSlot === slot;
                const isDisabled = isBlocked || isBooked;

                let background = "rgba(34, 197, 94, 0.08)";
                let border = "1px solid rgba(34, 197, 94, 0.35)";
                let color = "#4ade80";
                let dotIcon = "🟢";
                let statusLabel = "";

                if (isSelected) {
                  background = "var(--orange)";
                  border = "1px solid var(--orange)";
                  color = "#0a0a0a";
                  dotIcon = "✓";
                } else if (isBooked) {
                  background = "rgba(239, 68, 68, 0.2)";
                  border = "1px solid rgba(239, 68, 68, 0.6)";
                  color = "#f87171";
                  dotIcon = "🔴";
                  statusLabel = "Booked";
                } else if (isBlocked) {
                  background = "rgba(245, 158, 11, 0.2)";
                  border = "1px solid rgba(245, 158, 11, 0.6)";
                  color = "#e8a33d";
                  dotIcon = "🟡";
                  statusLabel = "Maint";
                }

                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => setSelectedSlot(slot)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      fontSize: "0.78rem",
                      fontWeight: 600,
                      padding: "0.6rem 0.75rem",
                      borderRadius: "var(--radius-md)",
                      opacity: isDisabled ? 0.85 : 1,
                      cursor: isDisabled ? "not-allowed" : "pointer",
                      background,
                      border,
                      color,
                      textDecoration: isBlocked ? "line-through" : "none",
                      boxShadow: isSelected
                        ? "0 4px 14px rgba(255, 77, 36, 0.45)"
                        : "none",
                      transition: "all 0.2s ease",
                    }}
                    title={
                      isBooked
                        ? "This time slot is acquired by another user"
                        : isBlocked
                          ? "Blocked for maintenance"
                          : isSelected
                            ? "Selected slot"
                            : "Click to select this available slot"
                    }
                  >
                    <span>{slot}</span>
                    <span
                      style={{
                        fontSize: "0.72rem",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.25rem",
                      }}
                    >
                      <span>{dotIcon}</span>
                      {statusLabel && <span>{statusLabel}</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Split-Pay Feature Section */}
          <div
            style={{
              background: "rgba(6, 182, 212, 0.08)",
              border: "1px solid rgba(6, 182, 212, 0.3)",
              borderRadius: "var(--radius-md)",
              padding: "1rem",
              margin: "1.5rem 0",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "0.5rem",
              }}
            >
              <span
                style={{
                  fontSize: "0.9rem",
                  fontWeight: 700,
                  color: "#6fc7c1",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.4rem",
                }}
              >
                <Share2 size={16} /> Track Split-Pay Shares
              </span>
              <input
                type="checkbox"
                checked={isSplitPayEnabled}
                onChange={(e) => setIsSplitPayEnabled(e.target.checked)}
                style={{
                  width: "18px",
                  height: "18px",
                  accentColor: "var(--accent-cyan)",
                  cursor: "pointer",
                }}
              />
            </div>

            {isSplitPayEnabled && (
              <div style={{ marginTop: "0.8rem" }}>
                <p
                  style={{
                    fontSize: "0.78rem",
                    color: "var(--text-muted)",
                    marginBottom: "0.6rem",
                  }}
                >
                  Add your teammates' emails. We will generate shareable payment
                  links for their fraction!
                </p>

                <div
                  style={{
                    display: "flex",
                    gap: "0.4rem",
                    marginBottom: "0.6rem",
                  }}
                >
                  <input
                    type="email"
                    placeholder="teammate@example.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="form-input"
                    style={{ padding: "0.4rem 0.6rem" }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddTeammate();
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleAddTeammate}
                    className="btn btn-accent btn-sm"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.3rem",
                  }}
                >
                  {teammates.map((tm, idx) => (
                    <div
                      key={tm}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        background: "rgba(0,0,0,0.3)",
                        padding: "0.3rem 0.6rem",
                        borderRadius: "4px",
                        fontSize: "0.78rem",
                      }}
                    >
                      <span style={{ overflowWrap: "anywhere" }}>{tm}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTeammate(idx)}
                        style={{
                          background: "none",
                          border: "none",
                          color: "var(--accent-danger)",
                          cursor: "pointer",
                        }}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Price Calculation Summary */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "1.2rem",
            }}
          >
            <span style={{ fontSize: "0.88rem", color: "var(--text-muted)" }}>
              {isSplitPayEnabled
                ? `Your share (1 of ${teammates.length + 1}):`
                : "Total Price:"}
            </span>
            <span
              style={{
                fontSize: "1.5rem",
                fontWeight: 800,
                color: "var(--accent-mint)",
              }}
            >
              ${perPersonShare}
            </span>
          </div>

          <button
            type="button"
            onClick={handleConfirmBooking}
            disabled={isBooking || !activeCourt}
            className="btn btn-primary"
            style={{
              width: "100%",
              padding: "0.85rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              fontWeight: 700,
            }}
          >
            <CreditCard size={18} />{" "}
            {isBooking
              ? "Confirming..."
              : activeCourt
                ? "Confirm Booking"
                : "No Courts Available Yet"}
          </button>
        </div>
      </div>

      {/* FULLSCREEN PHOTO LIGHTBOX MODAL */}
      {activePhotoModalIndex !== null && (
        <div
          className="modal-overlay lightbox-overlay"
          onClick={() => setActivePhotoModalIndex(null)}
        >
          <div
            style={{ position: "relative", maxWidth: "800px", width: "100%" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close photo"
              className="lightbox-close"
              onClick={() => setActivePhotoModalIndex(null)}
            >
              <X size={24} />
            </button>

            <SafeImage
              src={venue.photos[activePhotoModalIndex]}
              alt={`${venue.name} enlarged photo`}
              fallbackSport={venue.sports?.[0]}
              loading="eager"
              style={{
                width: "100%",
                maxHeight: "75vh",
                objectFit: "contain",
                borderRadius: "var(--radius-lg)",
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
