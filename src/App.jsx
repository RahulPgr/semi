import React, { useState, useEffect } from "react";
import { AppProvider, useApp } from "./context/AppContext";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { OTPModal } from "./components/OTPModal";
import { SplitPayModal } from "./components/SplitPayModal";
import { CreateMatchModal } from "./components/CreateMatchModal";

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
  const { currentUser, setIsCreateMatchModalOpen, toastMessage } = useApp();
  const [activeTab, setActiveTab] = useState("home");
  const [selectedVenueId, setSelectedVenueId] = useState(null);

  const updateTab = (nextTab, venueId = null, shouldPushHistory = true) => {
    setActiveTab(nextTab);
    setSelectedVenueId(venueId);

    if (typeof window !== "undefined" && shouldPushHistory) {
      window.history.pushState(
        { tab: nextTab, venueId },
        "",
        window.location.pathname,
      );
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      const { tab = "home", venueId = null } = window.history.state || {};
      setActiveTab(tab);
      setSelectedVenueId(tab === "venue-detail" ? venueId : null);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Sync tab with role changes
  useEffect(() => {
    if (currentUser?.role === "Facility Owner") {
      setActiveTab("owner-dashboard");
      setSelectedVenueId(null);
      if (typeof window !== "undefined") {
        window.history.pushState(
          { tab: "owner-dashboard", venueId: null },
          "",
          window.location.pathname,
        );
      }
    } else if (currentUser?.role === "Admin") {
      setActiveTab("admin-dashboard");
      setSelectedVenueId(null);
      if (typeof window !== "undefined") {
        window.history.pushState(
          { tab: "admin-dashboard", venueId: null },
          "",
          window.location.pathname,
        );
      }
    } else if (currentUser?.role === "User") {
      setActiveTab("home");
      setSelectedVenueId(null);
      if (typeof window !== "undefined") {
        window.history.pushState(
          { tab: "home", venueId: null },
          "",
          window.location.pathname,
        );
      }
    }
  }, [currentUser?.role]);

  const handleSelectVenue = (venueId) => {
    updateTab("venue-detail", venueId);
  };

  return (
    <div
      style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}
    >
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div
          style={{
            position: "fixed",
            bottom: "2rem",
            right: "2rem",
            zIndex: 2000,
            background:
              toastMessage.type === "error"
                ? "#ef4444"
                : toastMessage.type === "info"
                  ? "#06b6d4"
                  : "#10b981",
            color: "#000",
            fontWeight: 700,
            fontSize: "0.9rem",
            padding: "0.85rem 1.4rem",
            borderRadius: "var(--radius-md)",
            boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
            animation: "fadeIn 0.3s ease",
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
      <main style={{ flex: 1 }}>
        {activeTab === "home" && (
          <UserHome
            onSelectVenue={handleSelectVenue}
            onNavigateTab={(nextTab) => updateTab(nextTab, null)}
          />
        )}

        {activeTab === "venue-detail" && (
          <VenueDetails
            venueId={selectedVenueId}
            onBack={() => updateTab("home", null)}
            onNavigateTab={(nextTab) => updateTab(nextTab, null)}
          />
        )}

        {activeTab === "matchmaking" && (
          <SoloMatchmaking
            onOpenCreateModal={() => setIsCreateMatchModalOpen(true)}
          />
        )}

        {activeTab === "bookings" && <MyBookings />}

        {activeTab === "profile" && <UserProfile />}

        {activeTab === "auth" && <AuthPage />}

        {/* Facility Owner Views */}
        {activeTab === "owner-dashboard" && <OwnerDashboard />}

        {activeTab === "owner-bookings" && <OwnerBookings />}

        {/* Admin Views */}
        {activeTab === "admin-dashboard" && <AdminDashboard />}

        {activeTab === "user-management" && <UserManagement />}
      </main>

      {/* Global Modals */}
      <OTPModal />
      <SplitPayModal />
      <CreateMatchModal />

      {/* Footer */}
      <Footer />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
