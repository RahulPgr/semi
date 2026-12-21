import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { addDaysLocal, isPastLocalDate, todayLocal } from "../utils/dateUtils";
import { Users, X, Plus } from "lucide-react";

export const CreateMatchModal = () => {
  const {
    isCreateMatchModalOpen,
    setIsCreateMatchModalOpen,
    venues,
    courts,
    createOpenMatch,
    showToast,
  } = useApp();

  const approvedVenues = (venues || []).filter(
    (v) => v && v.status === "Approved",
  );
  const todayStr = todayLocal();

  const [selectedVenueId, setSelectedVenueId] = useState("");
  const [selectedCourtId, setSelectedCourtId] = useState("");
  const [date, setDate] = useState(todayStr);
  const [timeSlot, setTimeSlot] = useState("18:00 - 19:00");
  const [totalSlots, setTotalSlots] = useState(6);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [skillLevel, setSkillLevel] = useState("Intermediate");
  const [description, setDescription] = useState(
    "Looking for players to complete our session!",
  );

  const currentVenue =
    approvedVenues.find((venue) => venue.id === selectedVenueId) ||
    approvedVenues[0];
  const venueCourts = (courts || []).filter(
    (court) => court && court.venueId === currentVenue?.id,
  );
  const selectedCourt =
    venueCourts.find((court) => court.id === selectedCourtId) || venueCourts[0];

  if (!isCreateMatchModalOpen) return null;

  // Sport and cost come from the real court (server derives them too);
  // a free sport picker previously created e.g. Football matches on
  // cricket courts, and a free fee field let hosts set any price.
  const parsedCost = Number(selectedCourt?.pricePerHour || 0);
  const parsedSlots = Math.min(22, Math.max(2, parseInt(totalSlots, 10) || 6));
  const perPlayerCost = parsedCost
    ? (parsedCost / parsedSlots).toFixed(2)
    : "0.00";

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!currentVenue || !selectedCourt) {
      showToast("This venue has no courts available for matches yet.", "error");
      return;
    }
    if (!date || isPastLocalDate(date)) {
      showToast("Please choose today or a future match date.", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      await createOpenMatch({
        venueId: currentVenue.id,
        venueName: currentVenue.name,
        courtId: selectedCourt.id,
        courtName: selectedCourt.name,
        sport: selectedCourt.sport,
        date,
        timeSlot,
        totalCost: parsedCost,
        totalSlots: parsedSlots,
        skillLevel,
        description,
      });
    } catch {
      // AppContext already shows the server error as a toast.
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content animate-fade" style={{ maxWidth: "560px" }}>
        <button
          type="button"
          aria-label="Close"
          onClick={() => setIsCreateMatchModalOpen(false)}
          style={{
            position: "absolute",
            top: "1.2rem",
            right: "1.2rem",
            background: "none",
            border: "none",
            color: "var(--text-muted)",
            cursor: "pointer",
          }}
        >
          <X size={20} />
        </button>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.8rem",
            marginBottom: "1.2rem",
          }}
        >
          <div
            style={{
              width: "46px",
              height: "46px",
              borderRadius: "14px",
              background: "rgba(124, 106, 174, 0.2)",
              color: "var(--accent-light)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Users size={24} />
          </div>
          <div>
            <h3 style={{ fontSize: "1.3rem", margin: 0 }}>
              Create Open Solo Match
            </h3>
            <span style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
              Host a game for Cricket, Football, Pickleball, Badminton, or
              Kabaddi
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Select Sports Venue</label>
            <select
              className="form-select"
              value={currentVenue?.id || ""}
              onChange={(e) => {
                setSelectedVenueId(e.target.value);
                setSelectedCourtId("");
              }}
            >
              {approvedVenues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.shortLocation})
                </option>
              ))}
            </select>
          </div>

          {venueCourts.length > 0 && (
            <div className="form-group">
              <label className="form-label">Select Court</label>
              <select
                className="form-select"
                value={selectedCourt?.id || ""}
                onChange={(e) => setSelectedCourtId(e.target.value)}
              >
                {venueCourts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (${c.pricePerHour}/hr)
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Sport Category</label>
              <input
                type="text"
                className="form-input"
                value={selectedCourt?.sport || "No court available"}
                readOnly
              />
            </div>

            <div className="form-group">
              <label className="form-label">Skill Level Needed</label>
              <select
                className="form-select"
                value={skillLevel}
                onChange={(e) => setSkillLevel(e.target.value)}
              >
                <option value="Casual / Beginner">Casual / Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced / Competitive">
                  Advanced / Competitive
                </option>
                <option value="Open to All">Open to All</option>
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Match Date</label>
              <input
                type="date"
                className="form-input"
                value={date}
                min={todayLocal()}
                max={addDaysLocal(365)}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Time Slot</label>
              <select
                className="form-select"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
              >
                <option value="06:00 - 07:00">06:00 AM - 07:00 AM</option>
                <option value="07:00 - 08:00">07:00 AM - 08:00 AM</option>
                <option value="08:00 - 09:00">08:00 AM - 09:00 AM</option>
                <option value="17:00 - 18:00">05:00 PM - 06:00 PM</option>
                <option value="18:00 - 19:00">06:00 PM - 07:00 PM</option>
                <option value="19:00 - 20:00">07:00 PM - 08:00 PM</option>
                <option value="20:00 - 21:00">08:00 PM - 09:00 PM</option>
                <option value="21:00 - 22:00">09:00 PM - 10:00 PM</option>
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Total Court Fee ($)</label>
              <input
                type="number"
                className="form-input"
                value={parsedCost || ""}
                readOnly
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Total Player Slots</label>
              <input
                type="number"
                className="form-input"
                value={totalSlots}
                onChange={(e) => setTotalSlots(e.target.value)}
                min="2"
                max="22"
                required
              />
            </div>
          </div>

          <div
            style={{
              background: "rgba(255, 77, 36, 0.1)",
              border: "1px solid rgba(255, 77, 36, 0.3)",
              borderRadius: "var(--radius-md)",
              padding: "0.8rem 1rem",
              marginBottom: "1.2rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
              Each player (including you) pays:
            </span>
            <span
              style={{
                fontSize: "1.3rem",
                fontWeight: 800,
                color: "var(--accent-mint)",
              }}
            >
              ${perPlayerCost}{" "}
              <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                / player
              </span>
            </span>
          </div>

          <div className="form-group">
            <label className="form-label">Notes for Solo Players</label>
            <textarea
              className="form-textarea"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. friendly match, bringing extra gear..."
            />
          </div>

          <div style={{ display: "flex", gap: "0.6rem", marginTop: "1.5rem" }}>
            <button
              type="button"
              onClick={() => setIsCreateMatchModalOpen(false)}
              className="btn btn-secondary"
              style={{ flex: 1 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !selectedCourt}
              className="btn btn-primary"
              style={{ flex: 2 }}
            >
              <Plus size={16} />{" "}
              {isSubmitting ? "Publishing..." : "Publish Open Match"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
