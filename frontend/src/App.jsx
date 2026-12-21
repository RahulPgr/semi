import React, { useEffect, useRef, useState } from "react";
import { AppProvider, useApp } from "./context/AppContext";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { SplitPayModal } from "./components/SplitPayModal";
import { CreateMatchModal } from "./components/CreateMatchModal";
import { ShieldAlert, Lock, ArrowLeft } from "lucide-react";

// Pages
import { UserHome } from "./pages/user/UserHome";
import { VenueDetails } from "./pages/user/VenueDetails";
import { SoloMatchmaking } from "./pages/user/SoloMatchmaking";
import { MyBookings } from "./pages/user/MyBookings";
import { UserProfile } from "./pages/user/UserProfile";
import { AuthPage } from "./pages/AuthPage";

import { OwnerDashboard } from "./pages/owner/OwnerDashboard";
import { OwnerBookings } from "./pages/owner/OwnerBookings";

import { AdminDashboard } from "./pages/admin/AdminDashboard";
import { UserManagement } from "./pages/admin/UserManagement";

const AppContent = () => {
  const {
    currentUser,
    isAuthLoading,
    setIsCreateMatchModalOpen,
    toastMessage,
    showToast,
  } = useApp();
  const [activeTab, setActiveTab] = useState("home");
  const [selectedVenueId, setSelectedVenueId] = useState(null);
  const [venueSportFilter, setVenueSportFilter] = useState("All");

  const updateTab = (nextTab, venueId = null, shouldPushHistory = true) => {
    setActiveTab(nextTab);
    setSelectedVenueId(venueId);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (typeof window !== "undefined" && shouldPushHistory) {
      window.history.pushState(
        { tab: nextTab, venueId },
        "",
        window.location.pathname,
      );
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [activeTab, selectedVenueId]);

  // Scroll-reveal: fade/slide `.reveal` blocks in as they enter the viewport.
  // A MutationObserver also picks up cards added later (e.g. sport filtering).
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    const watch = (root) => {
      root
        .querySelectorAll?.(".reveal:not(.revealed)")
        .forEach((el) => observer.observe(el));
    };
    watch(document);
    const mutations = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (node.nodeType !== 1) return;
          if (node.classList?.contains("reveal")) observer.observe(node);
          watch(node);
        });
      });
    });
    mutations.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, []);

  // Mobile tab swipe: swipe left = next tab, swipe right = previous tab.
  // Only a strong horizontal gesture counts, and it is ignored inside the
  // hero carousel, modals, form fields, tables and horizontally
  // scrollable areas so normal scrolling/interaction is never hijacked.
  useEffect(() => {
    const tabOrder =
      currentUser?.role === "Admin"
        ? ["admin-dashboard", "user-management"]
        : currentUser?.role === "Facility Owner"
          ? [
              "home",
              "matchmaking",
              "bookings",
              "owner-dashboard",
              "owner-bookings",
            ]
          : ["home", "matchmaking", "bookings"];
    let start = null;

    const isBlockedTarget = (target) => {
      if (!target || target.nodeType !== 1) return true;
      if (
        target.closest(
          'input, textarea, select, button, a, [role="button"], [contenteditable="true"], .modal-overlay, .hero-shell, [data-no-tab-swipe="true"], table',
        )
      ) {
        return true;
      }
      let node = target;
      while (node && node !== document.body) {
        if (node.scrollWidth > node.clientWidth + 4) {
          const overflowX = window.getComputedStyle(node).overflowX;
          if (overflowX === "auto" || overflowX === "scroll") return true;
        }
        node = node.parentElement;
      }
      return false;
    };

    const onTouchStart = (event) => {
      start = null;
      if (window.innerWidth > 720 || event.touches.length !== 1) return;
      const touch = event.touches[0];
      // Leave screen edges to the browser's own back/forward gestures.
      if (touch.clientX < 24 || touch.clientX > window.innerWidth - 24) return;
      if (isBlockedTarget(event.target)) return;
      start = { x: touch.clientX, y: touch.clientY, time: Date.now() };
    };

    const onTouchEnd = (event) => {
      if (!start || event.changedTouches.length !== 1) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      const elapsed = Date.now() - start.time;
      start = null;
      if (elapsed > 600) return;
      if (Math.abs(dx) < 90 || Math.abs(dx) < Math.abs(dy) * 2) return;
      const index = tabOrder.indexOf(activeTab);
      if (index === -1) return;
      const nextIndex = dx < 0 ? index + 1 : index - 1;
      if (nextIndex < 0 || nextIndex >= tabOrder.length) return;
      updateTab(tabOrder[nextIndex], null);
    };

    const onTouchCancel = () => {
      start = null;
    };
    document.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("touchend", onTouchEnd, { passive: true });
    document.addEventListener("touchcancel", onTouchCancel, {
      passive: true,
    });
    return () => {
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("touchend", onTouchEnd);
      document.removeEventListener("touchcancel", onTouchCancel);
    };
  }, [activeTab, currentUser?.role]);

  useEffect(() => {
    const handlePopState = () => {
      const { tab = "home", venueId = null } = window.history.state || {};
      setActiveTab(tab);
      setSelectedVenueId(tab === "venue-detail" ? venueId : null);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const previousUserIdRef = useRef(null);
  if (previousUserIdRef.current !== (currentUser?.id || null)) {
    previousUserIdRef.current = currentUser?.id || null;
    if (currentUser && (activeTab === "home" || activeTab === "auth")) {
      if (currentUser.role === "Facility Owner") {
        setActiveTab("owner-dashboard");
      } else if (currentUser.role === "Admin") {
        setActiveTab("admin-dashboard");
      } else if (activeTab === "auth") {
        // Players were left sitting on the auth page after sign-in.
        setActiveTab("home");
      }
    }
  }

  const handleSelectVenue = (venueId) => {
    updateTab("venue-detail", venueId);
  };

  // Footer links live on every tab, but #venues-section only exists on
  // Home — navigate there first, then scroll once it has rendered.
  const handleNavigateToVenues = (sport = "All") => {
    setVenueSportFilter(sport);
    if (activeTab !== "home") {
      setActiveTab("home");
      setSelectedVenueId(null);
      window.history.pushState(
        { tab: "home", venueId: null },
        "",
        window.location.pathname,
      );
    }
    window.setTimeout(() => {
      document
        .getElementById("venues-section")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  };

  // Helper for Route Protection
  const renderProtectedContent = () => {
    // Protected Tabs requiring authentication
    const authRequiredTabs = [
      "bookings",
      "profile",
      "owner-dashboard",
      "owner-bookings",
      "admin-dashboard",
      "user-management",
    ];

    if (authRequiredTabs.includes(activeTab) && !currentUser) {
      return (
        <div
          className="container"
          style={{
            paddingTop: "3rem",
            paddingBottom: "4rem",
            textAlign: "center",
          }}
        >
          <div
            className="glass-panel"
            style={{ maxWidth: "460px", margin: "0 auto", padding: "2.5rem" }}
          >
            <div
              style={{
                width: "56px",
                height: "56px",
                borderRadius: "50%",
                background: "rgba(239, 68, 68, 0.1)",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ef4444",
                margin: "0 auto 1rem auto",
              }}
            >
              <Lock size={28} />
            </div>
            <h3 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>
              Authentication Required
            </h3>
            <p
              style={{
                color: "var(--text-muted)",
                fontSize: "0.9rem",
                marginBottom: "1.5rem",
              }}
            >
              You must be signed in to access your bookings, court management,
              and user settings.
            </p>
            <button
              type="button"
              onClick={() => updateTab("auth")}
              className="btn btn-primary"
              style={{ width: "100%", padding: "0.75rem", fontWeight: 700 }}
            >
              Sign In or Register
            </button>
          </div>
        </div>
      );
    }

    // Role Restrictions: Owner Views
    if (
      (activeTab === "owner-dashboard" || activeTab === "owner-bookings") &&
      currentUser?.role !== "Facility Owner" &&
      currentUser?.role !== "Admin"
    ) {
      return (
        <div
          className="container"
          style={{
            paddingTop: "3rem",
            paddingBottom: "4rem",
            textAlign: "center",
          }}
        >
          <div
            className="glass-panel"
            style={{ maxWidth: "500px", margin: "0 auto", padding: "2.5rem" }}
          >
            <ShieldAlert
              size={48}
              style={{ color: "#e8a33d", marginBottom: "1rem" }}
            />
            <h3 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>
              Access Restricted
            </h3>
            <p
              style={{
                color: "var(--text-muted)",
                fontSize: "0.9rem",
                marginBottom: "1.5rem",
              }}
            >
              Facility Management portal is restricted to registered Facility
              Owners and Administrators.
            </p>
            <button
              type="button"
              onClick={() => updateTab("home")}
              className="btn btn-secondary"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              <ArrowLeft size={16} /> Return to Home
            </button>
          </div>
        </div>
      );
    }

    // Role Restrictions: Admin Views
    if (
      (activeTab === "admin-dashboard" || activeTab === "user-management") &&
      currentUser?.role !== "Admin"
    ) {
      return (
        <div
          className="container"
          style={{
            paddingTop: "3rem",
            paddingBottom: "4rem",
            textAlign: "center",
          }}
        >
          <div
            className="glass-panel"
            style={{ maxWidth: "500px", margin: "0 auto", padding: "2.5rem" }}
          >
            <ShieldAlert
              size={48}
              style={{ color: "#ef4444", marginBottom: "1rem" }}
            />
            <h3 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>
              Administrator Authorization Required
            </h3>
            <p
              style={{
                color: "var(--text-muted)",
                fontSize: "0.9rem",
                marginBottom: "1.5rem",
              }}
            >
              This section requires System Administrator permissions.
            </p>
            <button
              type="button"
              onClick={() => updateTab("home")}
              className="btn btn-secondary"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              <ArrowLeft size={16} /> Return to Home
            </button>
          </div>
        </div>
      );
    }

    // Unrestricted / Validated Routes
    switch (activeTab) {
      case "home":
        return (
          <UserHome
            onSelectVenue={handleSelectVenue}
            onNavigateTab={(nextTab) => updateTab(nextTab, null)}
            selectedSport={venueSportFilter}
            onSelectedSportChange={setVenueSportFilter}
          />
        );
      case "venue-detail":
        return (
          <VenueDetails
            venueId={selectedVenueId}
            onBack={() => updateTab("home", null)}
            onNavigateTab={(nextTab) => updateTab(nextTab, null)}
          />
        );
      case "matchmaking":
        return (
          <SoloMatchmaking
            onOpenCreateModal={() => {
              if (!currentUser) {
                showToast("Please sign in to host an open solo match.", "info");
                updateTab("auth", null);
                return;
              }
              setIsCreateMatchModalOpen(true);
            }}
            onNavigateTab={(nextTab) => updateTab(nextTab, null)}
          />
        );
      case "bookings":
        return <MyBookings />;
      case "profile":
        // Key by user so profile form state never carries over when
        // signing in as a different account without unmounting.
        return <UserProfile key={currentUser?.id || "guest"} />;
      case "auth":
        return <AuthPage />;
      case "owner-dashboard":
        return <OwnerDashboard />;
      case "owner-bookings":
        return <OwnerBookings />;
      case "admin-dashboard":
        return <AdminDashboard />;
      case "user-management":
        return <UserManagement />;
      default:
        return (
          <UserHome
            onSelectVenue={handleSelectVenue}
            onNavigateTab={(nextTab) => updateTab(nextTab, null)}
            selectedSport={venueSportFilter}
            onSelectedSportChange={setVenueSportFilter}
          />
        );
    }
  };

  if (isAuthLoading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--bg-main)",
        }}
      >
        <div style={{ textAlign: "center", color: "var(--text-muted)" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              border: "3px solid rgba(255,255,255,0.1)",
              borderTopColor: "var(--accent-primary)",
              borderRadius: "50%",
              animation: "spin 0.8s linear infinite",
              margin: "0 auto 1rem auto",
            }}
          />
          Loading QuickCourt...
        </div>
      </div>
    );
  }

  return (
    <div
      style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}
    >
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="app-toast"
          style={{
            position: "fixed",
            bottom: "2rem",
            right: "2rem",
            zIndex: 2000,
            background:
              toastMessage.type === "error"
                ? "linear-gradient(120deg, #ff3b30, #e03a12)"
                : toastMessage.type === "info"
                  ? "linear-gradient(120deg, #2f8f89, #7c6aae)"
                  : "linear-gradient(120deg, #ff4d24, #3aa6a0)",
            color:
              toastMessage.type === "success" || !toastMessage.type
                ? "#0a0a0a"
                : "#ffffff",
            border: "1px solid rgba(255,255,255,0.35)",
            fontWeight: 700,
            fontSize: "0.9rem",
            padding: "0.85rem 1.4rem",
            borderRadius: "var(--radius-md)",
            boxShadow: "0 18px 44px rgba(2,0,12,0.55)",
            animation: "popIn 0.35s cubic-bezier(0.16,1,0.3,1) both",
          }}
        >
          {toastMessage.message}
        </div>
      )}

      {/* Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(nextTab) => updateTab(nextTab, null)}
      />

      {/* Main Content Body */}
      <main style={{ flex: 1 }}>{renderProtectedContent()}</main>

      {/* Global Modals */}
      <SplitPayModal />
      <CreateMatchModal />

      {/* Footer */}
      <Footer onNavigateToVenues={handleNavigateToVenues} />
    </div>
  );
};

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Uncaught application error:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (typeof window !== "undefined") {
      window.location.href = window.location.origin;
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "var(--bg-main)",
            padding: "2rem",
            color: "#fff",
            textAlign: "center",
          }}
        >
          <div
            className="glass-panel"
            style={{ maxWidth: "480px", padding: "2.5rem" }}
          >
            <h2 style={{ fontSize: "1.6rem", marginBottom: "1rem" }}>
              QuickCourt Session Restored
            </h2>
            <p style={{ color: "var(--text-muted)", marginBottom: "1.5rem" }}>
              Click below to return to the application home screen.
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              className="btn btn-primary"
              style={{ width: "100%", padding: "0.8rem", fontWeight: 700 }}
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ErrorBoundary>
  );
}

export default App;
