import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { Users, X, Plus } from "lucide-react";

export const CreateMatchModal = () => {
  const {
    isCreateMatchModalOpen,
    setIsCreateMatchModalOpen,
    venues,
    courts,
    createOpenMatch,
  } = useApp();

  const approvedVenues = (venues || []).filter((v) => v && v.status === "Approved");
  const todayStr = new Date().toISOString().split("T")[0];

  const [selectedVenueId, setSelectedVenueId] = useState("");
  const [selectedCourtId, setSelectedCourtId] = useState("");
  const [sport, setSport] = useState("Cricket");
  const [date, setDate] = useState(todayStr);
  const [timeSlot, setTimeSlot] = useState("18:00 - 19:00");
  const [totalCost, setTotalCost] = useState(40);
  const [totalSlots, setTotalSlots] = useState(6);
  const [skillLevel, setSkillLevel] = useState("Intermediate");
  const [description, setDescription] = useState(
    "Looking for players to complete our session!",
  );

  // Sync initial venue selection when modal opens or approvedVenues change
  useEffect(() => {
    if (
      approvedVenues.length > 0 &&
      (!selectedVenueId ||
        !approvedVenues.some((v) => v && v.id === selectedVenueId))
    ) {
      setSelectedVenueId(approvedVenues[0].id);
      if (approvedVenues[0].sports?.length > 0) {
        setSport(approvedVenues[0].sports[0]);
      }
    }
  }, [approvedVenues, isCreateMatchModalOpen]);

  // Sync courts for selected venue
  const currentVenue =
    (venues || []).find((v) => v && v.id === selectedVenueId) || approvedVenues[0];
  const venueCourts = (courts || []).filter(
    (c) => c && c.venueId === (currentVenue?.id || selectedVenueId),
  );

  useEffect(() => {
    if (venueCourts.length > 0) {
      setSelectedCourtId(venueCourts[0].id);
    }
  }, [selectedVenueId, courts]);

  if (!isCreateMatchModalOpen) return null;

  const parsedCost = Math.max(1, parseFloat(totalCost) || 40);
  const parsedSlots = Math.max(1, parseInt(totalSlots) || 6);
  const perPlayerCost = (parsedCost / parsedSlots).toFixed(2);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!currentVenue) return;

    const courtObj =
      (courts || []).find((c) => c && c.id === selectedCourtId) || venueCourts[0];

    createOpenMatch({
      venueId: currentVenue.id,
      venueName: currentVenue.name,
      courtName: courtObj ? courtObj.name : `${sport} Court 1`,
      sport,
      date,
      timeSlot,
      totalCost: parsedCost,
      totalSlots: parsedSlots,
      skillLevel,
      description,
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content animate-fade" style={{ maxWidth: "560px" }}>
        <button
          type="button"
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
              background: "rgba(99, 102, 241, 0.2)",
              color: "var(--accent-light)",
              display: "flex",
              alignItems: "center",
              justify: "center",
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
              value={selectedVenueId || approvedVenues[0]?.id || ""}
              onChange={(e) => {
                setSelectedVenueId(e.target.value);
                const v = venues.find((v) => v.id === e.target.value);
                if (v && v.sports?.length > 0) setSport(v.sports[0]);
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
                value={selectedCourtId || venueCourts[0]?.id || ""}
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
              <select
                className="form-select"
                value={sport}
                onChange={(e) => setSport(e.target.value)}
              >
                <option value="Cricket">Cricket</option>
                <option value="Football">Football</option>
                <option value="Pickleball">Pickleball</option>
                <option value="Badminton">Badminton</option>
                <option value="Kabaddi">Kabaddi</option>
              </select>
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
                value={totalCost}
                onChange={(e) => setTotalCost(e.target.value)}
                min="10"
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
              background: "rgba(16, 185, 129, 0.1)",
              border: "1px solid rgba(16, 185, 129, 0.3)",
              borderRadius: "var(--radius-md)",
              padding: "0.8rem 1rem",
              marginBottom: "1.2rem",
              display: "flex",
              alignItems: "center",
              justify: "space-between",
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
              className="btn btn-primary"
              style={{ flex: 2 }}
            >
              <Plus size={16} /> Publish Open Match
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
