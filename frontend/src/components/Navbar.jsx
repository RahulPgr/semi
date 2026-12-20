import React, { useEffect, useState } from "react";
import { SafeImage } from "../components/SafeImage";
import { useApp } from "../context/AppContext";
import {
  Zap,
  Shield,
  Store,
  Users,
  Calendar,
  LogOut,
  LogIn,
} from "lucide-react";

/**
 * Navbar Component
 * Professional top header with sticky glassmorphism, route navigation, and secure session management.
 */
export const Navbar = ({ activeTab, setActiveTab }) => {
  const { currentUser, logout } = useApp();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`site-header ${isScrolled ? "site-header-scrolled" : ""}`}
      style={{
        position: "sticky",
        top: 0,
        zIndex: 100,
        background: "rgba(10, 10, 10, 0.82)",
        backdropFilter: "blur(16px)",
        borderBottom: "1px solid var(--border-color)",
      }}
    >
      {/* Main Navbar */}
      <div
        className="container nav-shell"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          minHeight: "72px",
          paddingTop: "0.5rem",
          paddingBottom: "0.5rem",
          gap: "1rem",
          flexWrap: "wrap",
        }}
      >
        {/* Brand Logo */}
        <button
          type="button"
          className="brand-button"
          aria-label="QuickCourt home"
          onClick={() => setActiveTab("home")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          <div
            className="brand-logo"
            style={{
              width: "42px",
              height: "42px",
              borderRadius: "13px",
              background:
                "linear-gradient(135deg, var(--lime) 0%, #3aa6a0 48%, var(--violet) 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#0a0a0a",
              boxShadow: "0 8px 24px rgba(255, 77, 36, 0.45)",
            }}
          >
            <Zap size={24} strokeWidth={2.5} />
          </div>

          <div>
            <h2
              className="brand-name"
              style={{
                fontSize: "1.4rem",
                fontWeight: 800,
                margin: 0,
                lineHeight: 1,
                letterSpacing: "-0.02em",
              }}
            >
              Quick<span className="gradient-text">Court</span>
            </h2>
            <span
              className="brand-subtitle"
              style={{
                fontSize: "0.68rem",
                color: "var(--text-subtle)",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}
            >
              Sports Venue & Matchmaking
            </span>
          </div>
        </button>

        {/* Dynamic Navigation Links based on session role */}
        <nav
          className="main-nav"
          aria-label="Primary"
          style={{
            display: "flex",
            gap: "0.5rem",
            alignItems: "center",
            marginLeft: "1rem",
          }}
        >
          {currentUser?.role !== "Admin" && (
            <>
              <button
                type="button"
                onClick={() => setActiveTab("home")}
                className={`nav-tab ${activeTab === "home" ? "nav-tab-active" : ""}`}
              >
                Explore Venues
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("matchmaking")}
                className={`nav-tab ${activeTab === "matchmaking" ? "nav-tab-active-cyan" : ""}`}
              >
                <Users size={16} /> Join a Game (Solo)
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("bookings")}
                className={`nav-tab ${activeTab === "bookings" ? "nav-tab-active-emerald" : ""}`}
              >
                <Calendar size={16} /> My Bookings
              </button>
            </>
          )}

          {currentUser?.role === "Facility Owner" && (
            <>
              <button
                type="button"
                onClick={() => setActiveTab("owner-dashboard")}
                className={`nav-tab ${activeTab === "owner-dashboard" ? "nav-tab-active" : ""}`}
              >
                <Store size={16} /> Facility Management
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("owner-bookings")}
                className={`nav-tab ${activeTab === "owner-bookings" ? "nav-tab-active-emerald" : ""}`}
              >
                <Calendar size={16} /> Facility Bookings
              </button>
            </>
          )}

          {currentUser?.role === "Admin" && (
            <>
              <button
                type="button"
                onClick={() => setActiveTab("admin-dashboard")}
                className={`nav-tab ${activeTab === "admin-dashboard" ? "nav-tab-active" : ""}`}
              >
                <Shield size={16} /> Approvals & Overview
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("user-management")}
                className={`nav-tab ${activeTab === "user-management" ? "nav-tab-active-emerald" : ""}`}
              >
                <Users size={16} /> User Management
              </button>
            </>
          )}
        </nav>

        {/* User Profile Badge / Sign In Button */}
        <div
          className="user-actions"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.8rem",
            flexShrink: 0,
            marginLeft: "auto",
          }}
        >
          {currentUser ? (
            <div
              style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
            >
              <button
                type="button"
                className="profile-button"
                onClick={() => setActiveTab("profile")}
                title="View Profile"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.6rem",
                  padding: "0.35rem 0.75rem",
                  background: "rgba(255, 255, 255, 0.05)",
                  border: "1px solid rgba(255, 255, 255, 0.12)",
                  borderRadius: "var(--radius-md)",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  whiteSpace: "nowrap",
                }}
              >
                <div
                  style={{
                    position: "relative",
                    width: "34px",
                    height: "34px",
                    flexShrink: 0,
                  }}
                >
                  <SafeImage
                    src={currentUser.avatar}
                    fallbackName={currentUser.name}
                    loading="eager"
                    alt={currentUser.name}
                    style={{
                      width: "34px",
                      height: "34px",
                      borderRadius: "50%",
                      objectFit: "cover",
                    }}
                  />
                  <span
                    style={{
                      position: "absolute",
                      bottom: 0,
                      right: 0,
                      width: "9px",
                      height: "9px",
                      borderRadius: "50%",
                      background: "#ff4d24",
                      border: "2px solid #0a0a0a",
                    }}
                  />
                </div>
                <div
                  className="profile-copy"
                  style={{
                    textAlign: "left",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                  }}
                >
                  <div
                    style={{
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      color: "#fff",
                      lineHeight: 1.1,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {currentUser.name}
                  </div>
                  <span
                    className={`badge ${
                      currentUser.role === "Admin"
                        ? "badge-purple"
                        : currentUser.role === "Facility Owner"
                          ? "badge-cyan"
                          : "badge-emerald"
                    }`}
                    style={{
                      fontSize: "0.6rem",
                      padding: "0.08rem 0.35rem",
                      marginTop: "0.15rem",
                      display: "inline-block",
                      width: "fit-content",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {currentUser.role}
                  </span>
                </div>
              </button>

              <button
                type="button"
                aria-label="Sign out"
                onClick={logout}
                className="btn btn-secondary btn-sm"
                title="Sign Out of Session"
                style={{
                  padding: "0.55rem",
                  borderRadius: "var(--radius-md)",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  height: "38px",
                }}
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setActiveTab("auth")}
              className="btn btn-primary signin-button"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                fontWeight: 700,
              }}
            >
              <LogIn size={16} />
              <span className="signin-label-full">Sign In / Register</span>
              <span className="signin-label-short">Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
