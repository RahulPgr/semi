import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { Share2, Copy, CheckCircle2, DollarSign, Users, X } from "lucide-react";

export const SplitPayModal = () => {
  const {
    activeSplitModalBooking,
    setActiveSplitModalBooking,
    updateSplitPayStatus,
    showToast,
  } = useApp();
  const [copiedLinkIndex, setCopiedLinkIndex] = useState(null);
  const [markingEmail, setMarkingEmail] = useState(null);

  if (!activeSplitModalBooking) return null;

  const booking = activeSplitModalBooking;
  const players = booking.splitPlayers || [];

  const handleCopyLink = async (index, email) => {
    const share = Number(players[index]?.share ?? players[index]?.amount ?? 0);
    const message = `QuickCourt split-pay reminder for ${booking.venueName}: your share is $${share.toFixed(2)} for booking ${booking.id}.`;
    try {
      await navigator.clipboard.writeText(message);
      setCopiedLinkIndex(index);
      showToast(`Split-pay reminder copied for ${email}.`);
      setTimeout(() => setCopiedLinkIndex(null), 2500);
    } catch {
      showToast("Copy failed. Please copy the reminder manually.", "error");
    }
  };

  const handleMarkPaid = async (email) => {
    if (markingEmail) return;
    setMarkingEmail(email);
    try {
      await updateSplitPayStatus(booking.id, email);
    } finally {
      setMarkingEmail(null);
    }
  };

  return (
    <div className="modal-overlay">
      <div
        className="modal-content animate-fade split-pay-modal"
        style={{ maxWidth: "580px" }}
      >
        <button
          type="button"
          aria-label="Close"
          onClick={() => setActiveSplitModalBooking(null)}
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
            marginBottom: "1rem",
          }}
        >
          <div
            style={{
              width: "46px",
              height: "46px",
              borderRadius: "14px",
              background: "rgba(6, 182, 212, 0.15)",
              color: "var(--accent-secondary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Share2 size={24} />
          </div>
          <div>
            <h3 style={{ fontSize: "1.3rem", margin: 0 }}>Split-Pay Tracker</h3>
            <span
              style={{
                fontSize: "0.82rem",
                color: "var(--text-muted)",
                overflowWrap: "anywhere",
              }}
            >
              Booking ID: {booking.id} • {booking.venueName}
            </span>
          </div>
        </div>

        {/* Bill Summary Card */}
        <div
          className="split-pay-summary"
          style={{
            background: "rgba(10, 10, 10, 0.8)",
            border: "1px solid var(--border-color)",
            borderRadius: "var(--radius-md)",
            padding: "1rem",
            marginBottom: "1.5rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
              Total Court Cost
            </div>
            <div
              style={{
                fontSize: "1.4rem",
                fontWeight: 800,
                color: "var(--accent-light)",
              }}
            >
              ${Number(booking.totalPrice || 0).toFixed(2)}
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
              Split Between
            </div>
            <div
              style={{
                fontSize: "1.1rem",
                fontWeight: 700,
                color: "#fff",
                display: "flex",
                alignItems: "center",
                gap: "0.3rem",
              }}
            >
              <Users size={16} style={{ color: "var(--accent-secondary)" }} />{" "}
              {players.length} People
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
              Share per person
            </div>
            <div
              style={{ fontSize: "1.3rem", fontWeight: 800, color: "#6fc7c1" }}
            >
              $
              {(
                Number(booking.totalPrice || 0) / (players.length || 1)
              ).toFixed(2)}
            </div>
          </div>
        </div>

        {/* Teammates Status List */}
        <h4
          style={{ fontSize: "0.95rem", marginBottom: "0.8rem", color: "#fff" }}
        >
          Teammate Shares
        </h4>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.8rem",
            marginBottom: "1.5rem",
          }}
        >
          {players.map((player, idx) => (
            <div
              key={player.email || idx}
              className="split-pay-row"
              style={{
                background: "rgba(255, 255, 255, 0.03)",
                border: "1px solid var(--border-color)",
                borderRadius: "var(--radius-md)",
                padding: "0.85rem 1rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "0.8rem",
              }}
            >
              <div
                className="split-pay-person"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.7rem",
                  minWidth: 0,
                }}
              >
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    background: "rgba(255,255,255,0.08)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 700,
                    fontSize: "0.9rem",
                  }}
                >
                  {(player.name || player.email || "?").charAt(0)}
                </div>
                <div>
                  <div
                    style={{
                      fontSize: "0.9rem",
                      fontWeight: 700,
                      color: "#fff",
                    }}
                  >
                    {player.name}
                  </div>
                  <div
                    style={{
                      fontSize: "0.78rem",
                      color: "var(--text-muted)",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {player.email}
                  </div>
                </div>
              </div>

              <div
                className="split-pay-actions"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.6rem",
                  flexWrap: "wrap",
                }}
              >
                <div style={{ textAlign: "right", marginRight: "0.4rem" }}>
                  <div
                    style={{
                      fontSize: "0.88rem",
                      fontWeight: 700,
                      color: "#fff",
                    }}
                  >
                    ${Number(player.share ?? player.amount ?? 0).toFixed(2)}
                  </div>
                  <span
                    className={`badge ${player.status === "Paid" ? "badge-emerald" : "badge-warning"}`}
                    style={{ fontSize: "0.65rem" }}
                  >
                    {player.status}
                  </span>
                </div>

                {player.status !== "Paid" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleCopyLink(idx, player.email)}
                      className="btn btn-secondary btn-sm"
                      title="Copy split-pay reminder"
                    >
                      {copiedLinkIndex === idx ? (
                        <CheckCircle2
                          size={14}
                          style={{ color: "var(--accent-light)" }}
                        />
                      ) : (
                        <Copy size={14} />
                      )}
                      {copiedLinkIndex === idx ? "Copied" : "Reminder"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMarkPaid(player.email)}
                      disabled={markingEmail === player.email}
                      className="btn btn-primary btn-sm"
                      title="Mark teammate share as paid"
                      style={{
                        fontSize: "0.75rem",
                        padding: "0.35rem 0.65rem",
                      }}
                    >
                      <DollarSign size={12} /> Mark Paid
                    </button>
                  </>
                ) : (
                  <CheckCircle2
                    size={22}
                    style={{ color: "var(--accent-light)" }}
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        <div
          style={{ display: "flex", justifyContent: "flex-end", gap: "0.6rem" }}
        >
          <button
            type="button"
            onClick={() => setActiveSplitModalBooking(null)}
            className="btn btn-secondary"
            style={{ width: "100%" }}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
