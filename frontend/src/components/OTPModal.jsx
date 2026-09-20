import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { ShieldCheck, X, RefreshCw, KeyRound } from "lucide-react";

export const OTPModal = () => {
  const {
    isOTPModalOpen,
    setIsOTPModalOpen,
    pendingOTPUser,
    completeOTPVerification,
    showToast,
  } = useApp();
  const [digits, setDigits] = useState(["", "", "", ""]);
  const [timer, setTimer] = useState(30);

  useEffect(() => {
    if (isOTPModalOpen) {
      setDigits(["", "", "", ""]);
      setTimer(30);
      const focusTimer = setTimeout(() => {
        const firstInput = document.getElementById("otp-input-0");
        if (firstInput) firstInput.focus();
      }, 50);
      return () => clearTimeout(focusTimer);
    }
  }, [isOTPModalOpen, pendingOTPUser]);

  useEffect(() => {
    let interval;
    if (isOTPModalOpen && timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isOTPModalOpen, timer]);

  if (!isOTPModalOpen || !pendingOTPUser) return null;

  const handleClose = () => {
    setDigits(["", "", "", ""]);
    setIsOTPModalOpen(false);
  };

  const handleDigitChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newDigits = [...digits];
    newDigits[index] = value.slice(-1);
    setDigits(newDigits);

    // Auto-focus next input box
    if (value && index < 3) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      const prevInput = document.getElementById(`otp-input-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const code = digits.join("");
    if (code.length < 4) {
      showToast("Please enter complete 4-digit security OTP code.", "error");
      return;
    }
    completeOTPVerification(code);
    setDigits(["", "", "", ""]);
  };

  const handleAutofill = () => {
    setDigits(["1", "2", "3", "4"]);
  };

  return (
    <div className="modal-overlay">
      <div
        className="modal-content animate-fade"
        style={{ maxWidth: "440px", textAlign: "center" }}
      >
        <button
          onClick={handleClose}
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
            width: "60px",
            height: "60px",
            borderRadius: "50%",
            background: "rgba(16, 185, 129, 0.15)",
            color: "var(--accent-primary)",
            display: "flex",
            alignItems: "center",
            justify: "center",
            margin: "0 auto 1.2rem auto",
            boxShadow: "0 0 20px rgba(16, 185, 129, 0.2)",
          }}
        >
          <KeyRound size={28} />
        </div>

        <h3 style={{ fontSize: "1.4rem", marginBottom: "0.4rem" }}>
          Verify Your Email
        </h3>
        <p
          style={{
            fontSize: "0.88rem",
            color: "var(--text-muted)",
            marginBottom: "1.5rem",
          }}
        >
          We sent a 4-digit security OTP code to <br />
          <strong style={{ color: "#fff" }}>{pendingOTPUser.email}</strong>
        </p>

        <form onSubmit={handleSubmit}>
          <div
            style={{
              display: "flex",
              gap: "0.8rem",
              justifyContent: "center",
              marginBottom: "1.5rem",
            }}
          >
            {digits.map((digit, idx) => (
              <input
                key={idx}
                id={`otp-input-${idx}`}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleDigitChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                style={{
                  width: "54px",
                  height: "60px",
                  fontSize: "1.8rem",
                  fontWeight: 800,
                  textAlign: "center",
                  background: "rgba(10, 15, 26, 0.9)",
                  border: digit
                    ? "2px solid var(--accent-primary)"
                    : "1px solid var(--border-color)",
                  borderRadius: "var(--radius-md)",
                  color: "var(--accent-light)",
                  boxShadow: digit
                    ? "0 0 12px rgba(16, 185, 129, 0.3)"
                    : "none",
                  outline: "none",
                }}
              />
            ))}
          </div>

          <div
            style={{
              fontSize: "0.78rem",
              color: "var(--text-muted)",
              marginBottom: "1.2rem",
            }}
          >
            Didn't receive the verification email? Check your spam folder or
            request a resend below.
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%", padding: "0.85rem" }}
          >
            Verify & Create Account
          </button>
        </form>

        <div
          style={{
            marginTop: "1.2rem",
            fontSize: "0.82rem",
            color: "var(--text-subtle)",
          }}
        >
          {timer > 0 ? (
            <span>
              Resend code in <strong style={{ color: "#fff" }}>{timer}s</strong>
            </span>
          ) : (
            <button
              onClick={() => setTimer(30)}
              style={{
                background: "none",
                border: "none",
                color: "var(--accent-primary)",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.3rem",
                fontWeight: 600,
              }}
            >
              <RefreshCw size={12} /> Resend OTP Code
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
