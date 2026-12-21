import React, { useState } from "react";
import { SafeImage } from "../components/SafeImage";
import { useApp } from "../context/AppContext";
import {
  Zap,
  Mail,
  Lock,
  User,
  ArrowRight,
  Eye,
  EyeOff,
  Phone,
  CheckCircle2,
  LogOut,
} from "lucide-react";

export const AuthPage = () => {
  const { login, register, showToast, currentUser, logout } = useApp();
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("User");
  const [avatar, setAvatar] = useState(
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&h=240&q=82",
  );

  const resetForm = () => {
    setEmail("");
    setPassword("");
    setFullName("");
    setPhone("");
    setRole("User");
    setShowPassword(false);
  };

  const switchMode = () => {
    resetForm();
    setIsSignUp((previous) => !previous);
  };

  const avatarOptions = [
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&h=240&q=82",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&h=240&q=82",
    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=240&h=240&q=82",
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&h=240&q=82",
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      if (isSignUp) {
        if (!fullName || !email || !password) {
          showToast("Please fill in all required fields.", "error");
          setIsSubmitting(false);
          return;
        }
        await register({
          name: fullName,
          email,
          password,
          role,
          phone,
          avatar,
        });
      } else {
        await login(email, password);
      }
    } catch (err) {
      showToast(err.message || "Authentication failed", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="container"
      style={{
        paddingTop: "3rem",
        paddingBottom: "4rem",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        className="glass-panel pop-in auth-card spotlight"
        style={{
          width: "100%",
          maxWidth: "480px",
          padding: "2.5rem",
          borderRadius: "var(--radius-lg)",
          overflow: "hidden",
          background:
            "radial-gradient(circle at 92% -8%, rgba(255, 77, 36, 0.28), transparent 55%), radial-gradient(circle at 0% 108%, rgba(255, 77, 36, 0.18), transparent 55%), linear-gradient(155deg, #181818, #0d0d0d)",
          boxShadow:
            "0 30px 80px rgba(2, 0, 12, 0.6), 0 0 60px -18px rgba(124, 106, 174, 0.8)",
          border: "1px solid rgba(244, 241, 234, 0.22)",
        }}
      >
        {/* Header Branding */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div
            className="floaty"
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "16px",
              background: "var(--orange)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#0a0a0a",
              margin: "0 auto 1rem auto",
              boxShadow: "0 12px 32px rgba(255, 77, 36, 0.5)",
            }}
          >
            <Zap size={30} strokeWidth={2.5} />
          </div>
          <h2 style={{ fontSize: "1.8rem", fontWeight: 800, margin: 0 }}>
            {isSignUp ? "Create " : "Sign In to "}
            <span className="gradient-text">QuickCourt</span>
            {isSignUp ? " Account" : ""}
          </h2>
          <p
            style={{
              fontSize: "0.88rem",
              color: "var(--text-muted)",
              marginTop: "0.4rem",
            }}
          >
            {isSignUp
              ? "Book sports venues, host solo matches & split court payments"
              : "Access your active bookings, court schedule & user profile"}
          </p>
        </div>

        {/* ACTIVE SESSION ENFORCEMENT BANNER */}
        {currentUser && (
          <div
            style={{
              background: "rgba(255, 77, 36, 0.1)",
              border: "1px solid rgba(255, 77, 36, 0.3)",
              borderRadius: "var(--radius-md)",
              padding: "1.2rem",
              marginBottom: "1.8rem",
              textAlign: "center",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem",
                color: "var(--accent-primary)",
                fontWeight: 700,
                fontSize: "0.95rem",
                marginBottom: "0.5rem",
              }}
            >
              <CheckCircle2 size={18} /> Active Session Established
            </div>
            <p
              style={{
                fontSize: "0.83rem",
                color: "var(--text-muted)",
                marginBottom: "1rem",
                lineHeight: 1.4,
              }}
            >
              You are currently signed in as <strong>{currentUser.name}</strong>{" "}
              (
              <span style={{ color: "var(--accent-light)" }}>
                {currentUser.role}
              </span>
              ). Other users cannot log in until you sign out.
            </p>
            <button
              type="button"
              onClick={() => {
                logout();
                resetForm();
              }}
              className="btn btn-secondary"
              style={{
                width: "100%",
                padding: "0.6rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem",
                fontSize: "0.85rem",
              }}
            >
              <LogOut size={16} /> Sign Out Current Session
            </button>
          </div>
        )}

        {!currentUser && (
          <form onSubmit={handleSubmit}>
            {isSignUp && (
              <>
                <div className="form-group">
                  <label
                    htmlFor="full-name"
                    className="form-label"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.4rem",
                    }}
                  >
                    <User size={14} /> Full Name
                  </label>
                  <input
                    type="text"
                    id="full-name"
                    autoComplete="name"
                    className="form-input"
                    placeholder="e.g. Alex Rivera"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label
                    htmlFor="phone"
                    className="form-label"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.4rem",
                    }}
                  >
                    <Phone size={14} /> Phone Number
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    autoComplete="tel"
                    className="form-input"
                    placeholder="+1 (555) 019-2834"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Select Account Role</label>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(2, 1fr)",
                      gap: "0.5rem",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setRole("User")}
                      className={`btn ${role === "User" ? "btn-primary" : "btn-secondary"}`}
                      style={{ fontSize: "0.78rem", padding: "0.5rem 0.2rem" }}
                    >
                      Player
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole("Facility Owner")}
                      className={`btn ${role === "Facility Owner" ? "btn-accent" : "btn-secondary"}`}
                      style={{ fontSize: "0.78rem", padding: "0.5rem 0.2rem" }}
                    >
                      Facility Owner
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Choose Profile Avatar</label>
                  <div
                    style={{
                      display: "flex",
                      gap: "0.8rem",
                      justifyContent: "center",
                    }}
                  >
                    {avatarOptions.map((url, idx) => (
                      <button
                        key={url}
                        type="button"
                        className="avatar-option"
                        aria-label={`Choose avatar ${idx + 1}`}
                        aria-pressed={avatar === url}
                        onClick={() => setAvatar(url)}
                      >
                        <SafeImage
                          src={url}
                          alt={`Avatar option ${idx + 1}`}
                          fallbackName="QuickCourt player"
                          style={{
                            width: "42px",
                            height: "42px",
                            borderRadius: "50%",
                            cursor: "pointer",
                            border:
                              avatar === url
                                ? "3px solid var(--accent-primary)"
                                : "2px solid transparent",
                            transform:
                              avatar === url ? "scale(1.1)" : "scale(1)",
                            transition: "all 0.2s ease",
                          }}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className="form-group">
              <label
                htmlFor="email"
                className="form-label"
                style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}
              >
                <Mail size={14} /> Email Address
              </label>
              <input
                type="email"
                id="email"
                autoComplete="email"
                className="form-input"
                placeholder="alex@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ position: "relative" }}>
              <label
                htmlFor="password"
                className="form-label"
                style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}
              >
                <Lock size={14} /> Password
              </label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  minLength={isSignUp ? 8 : undefined}
                  maxLength={128}
                  className="form-input"
                  placeholder={
                    isSignUp ? "At least 8 characters" : "Enter your password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingRight: "2.5rem" }}
                  required
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: "0.75rem",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "var(--text-muted)",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary"
              style={{
                width: "100%",
                padding: "0.85rem",
                marginTop: "1.2rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem",
                fontWeight: 700,
                fontSize: "0.95rem",
              }}
            >
              {isSubmitting
                ? "Authenticating..."
                : isSignUp
                  ? "Create Account"
                  : "Sign In securely"}{" "}
              <ArrowRight size={18} />
            </button>
          </form>
        )}

        {!currentUser && (
          <div
            style={{
              textAlign: "center",
              marginTop: "1.5rem",
              fontSize: "0.88rem",
              color: "var(--text-muted)",
            }}
          >
            {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
            <button
              type="button"
              onClick={switchMode}
              style={{
                background: "none",
                border: "none",
                color: "var(--accent-primary)",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {isSignUp ? "Sign In" : "Create Account"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
