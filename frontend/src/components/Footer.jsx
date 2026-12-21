import React from "react";
import { ArrowRight, ArrowUpRight, Zap } from "lucide-react";

/**
 * Footer — agency style: giant "READY TO PLAY?" CTA over matte black,
 * then honest platform links and credits.
 */
export const Footer = ({ onNavigateToVenues } = {}) => {
  const goToVenues = (event, sport = "All") => {
    // #venues-section only exists on Home; let App navigate there first.
    if (onNavigateToVenues) {
      event.preventDefault();
      onNavigateToVenues(sport);
    }
  };
  return (
    <footer className="site-footer">
      {/* Giant CTA */}
      <div className="footer-cta">
        <span className="eyebrow reveal">QuickCourt — Sports, sorted</span>
        <h2 className="footer-cta-title reveal" style={{ marginTop: "1.4rem" }}>
          Ready
          <br />
          <span className="mega-outline">to play?</span>
        </h2>
        <p
          className="reveal"
          style={{
            color: "var(--text-muted)",
            maxWidth: "520px",
            margin: "1.4rem auto 2.2rem",
            fontSize: "1.02rem",
          }}
        >
          Book a court, join an open game, and split the cost with your squad —
          all in one place.
        </p>
        <a
          href="#venues-section"
          onClick={(event) => goToVenues(event)}
          className="btn btn-primary reveal"
        >
          Book a court <ArrowRight size={18} />
        </a>
      </div>

      <div className="container">
        <div
          className="grid-4 footer-links"
          style={{
            borderTop: "1px solid var(--border-color)",
            paddingTop: "3rem",
            marginBottom: "2.5rem",
          }}
        >
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.6rem",
                marginBottom: "1rem",
              }}
            >
              <span
                style={{
                  width: "38px",
                  height: "38px",
                  borderRadius: "50%",
                  background: "var(--orange)",
                  color: "#0a0a0a",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <Zap size={20} strokeWidth={2.5} />
              </span>
              <h3 style={{ fontSize: "1.5rem" }}>
                Quick<span className="gradient-text">Court</span>
              </h3>
            </div>
            <p style={{ lineHeight: 1.65 }}>
              The all-in-one sports platform. Book venues online, join open solo
              games, split court fees with friends, and manage facility
              operations.
            </p>
          </div>

          <div>
            <h4 className="footer-col-title">Platform</h4>
            <ul
              style={{
                listStyle: "none",
                display: "flex",
                flexDirection: "column",
                gap: "0.55rem",
              }}
            >
              <li>Online venue booking</li>
              <li>Solo player matchmaking</li>
              <li>Split-pay teammate tracking</li>
              <li>Owner analytics &amp; slots</li>
              <li>Admin facility approvals</li>
            </ul>
          </div>

          <div>
            <h4 className="footer-col-title">Sports</h4>
            <ul
              style={{
                listStyle: "none",
                display: "flex",
                flexDirection: "column",
                gap: "0.55rem",
              }}
            >
              {[
                "Cricket",
                "Football",
                "Pickleball",
                "Badminton",
                "Kabaddi",
              ].map((sport) => (
                <li key={sport}>
                  <a
                    href="#venues-section"
                    onClick={(event) => goToVenues(event, sport)}
                  >
                    {sport} <ArrowUpRight size={13} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="footer-col-title">For owners</h4>
            <ul
              style={{
                listStyle: "none",
                display: "flex",
                flexDirection: "column",
                gap: "0.55rem",
              }}
            >
              <li>List your facility</li>
              <li>Manage courts &amp; slots</li>
              <li>Track bookings live</li>
              <li>Venue approval workflow</li>
            </ul>
          </div>
        </div>

        <div
          style={{
            borderTop: "1px solid var(--border-color)",
            paddingTop: "1.4rem",
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "0.8rem",
            fontSize: "0.82rem",
            color: "var(--text-subtle)",
          }}
        >
          <span>
            © {new Date().getFullYear()} QuickCourt. Your game. Your court.
          </span>
          <span>
            Demo platform — split-pay is tracking only, no live payments yet.
          </span>
        </div>
      </div>
    </footer>
  );
};
