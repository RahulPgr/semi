import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { User, Mail, Phone, Shield, Trophy, Save } from "lucide-react";

export const UserProfile = () => {
  const { currentUser, updateUserProfile } = useApp();

  const [name, setName] = useState(currentUser?.name || "");
  const [email, setEmail] = useState(currentUser?.email || "");
  const [phone, setPhone] = useState(currentUser?.phone || "+1 555-0192");
  const [favoriteSports, setFavoriteSports] = useState(
    currentUser?.favoriteSports || ["Badminton"],
  );

  const sportsList = [
    "Cricket",
    "Football",
    "Pickleball",
    "Badminton",
    "Kabaddi",
  ];

  const toggleSport = (sport) => {
    setFavoriteSports((prev) =>
      prev.includes(sport) ? prev.filter((s) => s !== sport) : [...prev, sport],
    );
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateUserProfile({
      name,
      email,
      phone,
      favoriteSports,
    });
  };

  if (!currentUser) return null;

  return (
    <div
      className="container animate-fade"
      style={{ paddingTop: "2.5rem", paddingBottom: "4rem", maxWidth: "680px" }}
    >
      <div className="glass-panel" style={{ padding: "2rem" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "1.2rem",
            marginBottom: "2rem",
          }}
        >
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            style={{
              width: "72px",
              height: "72px",
              borderRadius: "50%",
              objectFit: "cover",
              border: "3px solid var(--accent-primary)",
            }}
          />
          <div>
            <h2 style={{ fontSize: "1.6rem", margin: 0 }}>
              {currentUser.name}
            </h2>
            <div
              style={{ display: "flex", gap: "0.5rem", marginTop: "0.3rem" }}
            >
              <span className="badge badge-emerald">{currentUser.role}</span>
              <span className="badge badge-cyan">
                Status: {currentUser.status}
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSave}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                type="text"
                className="form-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginTop: "1rem" }}>
            <label className="form-label">Favorite Sports Preferences</label>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {sportsList.map((sport) => {
                const isSelected = favoriteSports.includes(sport);
                return (
                  <button
                    key={sport}
                    type="button"
                    onClick={() => toggleSport(sport)}
                    className={`btn btn-sm ${isSelected ? "btn-primary" : "btn-secondary"}`}
                  >
                    {sport}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%", padding: "0.85rem", marginTop: "1.5rem" }}
          >
            <Save size={18} /> Update Profile Info
          </button>
        </form>
      </div>
    </div>
  );
};
