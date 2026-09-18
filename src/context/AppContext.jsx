import React, { createContext, useContext, useState, useEffect } from "react";

const API_BASE_CANDIDATES = [
  import.meta.env.VITE_API_BASE_URL,
  "http://localhost:3001/api",
].filter(Boolean);

const AppContext = createContext();

const defaultStats = {
  totalUsers: 0,
  totalOwners: 0,
  totalVenues: 0,
  totalBookings: 0,
  totalMatches: 0,
  activeUsers: 0,
  bookingTrends: [],
  userRegistrationTrends: [],
  sportsPopularity: [],
  earningsSimulation: [],
};

const defaultOwnerAnalytics = {
  monthlyRevenue: 0,
  occupancyRate: 0,
  totalBookings: 0,
  topSport: "N/A",
  simulatedEarnings: 0,
  dailyTrends: [],
  peakHours: [],
};

const apiRequest = async (endpoint, options = {}) => {
  let lastError = null;

  for (const apiBase of API_BASE_CANDIDATES) {
    try {
      const response = await fetch(`${apiBase}${endpoint}`, {
        headers: {
          "Content-Type": "application/json",
          ...(options.headers || {}),
        },
        ...options,
      });

      const text = await response.text();
      let payload = null;

      try {
        payload = text ? JSON.parse(text) : null;
      } catch (error) {
        payload = text;
      }

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error(payload?.message || "Request failed");
        }
        lastError = new Error(payload?.message || "Request failed");
        continue;
      }

      return payload;
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("Unable to reach the backend API.");
};

export const AppProvider = ({ children }) => {
  const [venues, setVenues] = useState([]);
  const [courts, setCourts] = useState([]);
  const [openMatches, setOpenMatches] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [globalStats, setGlobalStats] = useState(defaultStats);
  const [ownerAnalytics, setOwnerAnalytics] = useState(defaultOwnerAnalytics);

  const [pendingOTPUser, setPendingOTPUser] = useState(null);
  const [isOTPModalOpen, setIsOTPModalOpen] = useState(false);
  const [activeSplitModalBooking, setActiveSplitModalBooking] = useState(null);
  const [isCreateMatchModalOpen, setIsCreateMatchModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message, type = "success") => {
    setToastMessage({ message, type, id: Date.now() });
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      try {
        const [
          venuesData,
          courtsData,
          matchesData,
          bookingsData,
          usersData,
          reportsData,
          statsData,
        ] = await Promise.all([
          apiRequest("/venues"),
          apiRequest("/courts"),
          apiRequest("/open-matches"),
          apiRequest("/bookings"),
          apiRequest("/users"),
          apiRequest("/reports"),
          apiRequest("/admin/stats"),
        ]);

        if (cancelled) return;

        setVenues(venuesData || []);
        setCourts(courtsData || []);
        setOpenMatches(matchesData || []);
        setBookings(bookingsData || []);
        setUsers(usersData || []);
        setReports(reportsData || []);
        setGlobalStats({
          ...defaultStats,
          ...(statsData || {}),
          totalUsers: statsData?.totalUsers ?? usersData?.length ?? 0,
          totalOwners:
            statsData?.totalOwners ??
            usersData?.filter((u) => u.role === "Facility Owner").length ??
            0,
          totalBookings: statsData?.totalBookings ?? bookingsData?.length ?? 0,
          totalMatches: statsData?.totalMatches ?? matchesData?.length ?? 0,
          activeUsers:
            statsData?.activeUsers ??
            usersData?.filter((u) => u.status === "Active").length ??
            0,
        });
        setOwnerAnalytics((prev) => ({
          ...prev,
          totalBookings: bookingsData?.length || 0,
        }));
      } catch (error) {
        if (!cancelled) {
          showToast(error.message || "Unable to load backend data.", "error");
        }
      }
    };

    loadData();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!currentUser || !users.length) return;

    const isTemporaryRoleDemo =
      currentUser.id?.startsWith("demo-") ||
      currentUser.name?.includes("Demo User") ||
      currentUser.email?.includes("demo.");

    if (!isTemporaryRoleDemo) return;

    const realRoleUser = users.find((user) => user.role === currentUser.role);
    if (realRoleUser) {
      setCurrentUser(realRoleUser);
    }
  }, [currentUser, users]);

  const login = async (email, password) => {
    const result = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    setCurrentUser(result.user);
    showToast(`Welcome back, ${result.user.name}!`);
    return result.user;
  };

  const startRegistration = (userData) => {
    const existing = users.find(
      (u) => u.email.toLowerCase() === userData.email.toLowerCase(),
    );
    if (existing) {
      throw new Error("An account with this email already exists.");
    }
    setPendingOTPUser(userData);
    setIsOTPModalOpen(true);
  };

  const completeOTPVerification = async () => {
    if (!pendingOTPUser) return;

    const result = await apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: pendingOTPUser.name,
        email: pendingOTPUser.email,
        password: pendingOTPUser.password,
        role: pendingOTPUser.role || "User",
        phone: pendingOTPUser.phone || "+1 555-0100",
        favoriteSports: pendingOTPUser.favoriteSports || [
          "Cricket",
          "Badminton",
        ],
      }),
    });

    setUsers((prev) => [result.user, ...prev]);
    setCurrentUser(result.user);
    setPendingOTPUser(null);
    setIsOTPModalOpen(false);
    showToast("Registration successful & OTP verified!");
  };

  const switchRole = (newRole) => {
    const matchedUser = users.find((u) => u.role === newRole);

    const targetUser = matchedUser || {
      id: `demo-${newRole.toLowerCase().replace(/\s+/g, "-")}`,
      name: `${newRole} Demo User`,
      role: newRole,
      email: `demo.${newRole.toLowerCase().replace(/\s+/g, ".")}@example.com`,
      status: "Active",
      avatar:
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
    };

    setCurrentUser(targetUser);
    showToast(`Switched active view to: ${newRole}`);
  };

  const logout = () => {
    setCurrentUser(null);
    showToast("Signed out successfully.");
  };

  const addBooking = async ({
    venueId,
    venueName,
    courtName,
    sport,
    date,
    timeSlot,
    totalPrice,
    splitPay = false,
    splitEmails = [],
  }) => {
    if (!currentUser) throw new Error("You must be logged in to book a court.");

    const newBooking = await apiRequest("/bookings", {
      method: "POST",
      body: JSON.stringify({
        userId: currentUser.id,
        userName: currentUser.name,
        userEmail: currentUser.email,
        venueId,
        venueName,
        courtName,
        sport,
        date,
        timeSlot,
        totalPrice,
        splitPay,
        splitEmails,
      }),
    });

    setBookings((prev) => [newBooking, ...prev]);
    showToast(`Booking confirmed for ${courtName}!`);
    return newBooking;
  };

  const cancelBooking = (bookingId) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: "Cancelled" } : b)),
    );
    showToast("Booking has been cancelled.", "info");
  };

  const updateSplitPayStatus = (bookingId, playerEmail) => {
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === bookingId) {
          const updatedPlayers = b.splitPlayers.map((p) =>
            p.email.toLowerCase() === playerEmail.toLowerCase()
              ? { ...p, status: "Paid" }
              : p,
          );
          return { ...b, splitPlayers: updatedPlayers };
        }
        return b;
      }),
    );
    showToast(`Payment received from ${playerEmail}!`);
  };

  const createOpenMatch = async ({
    venueId,
    venueName,
    courtName,
    sport,
    date,
    timeSlot,
    totalCost,
    totalSlots,
    skillLevel,
    description,
  }) => {
    if (!currentUser) throw new Error("Please login to create an open match.");

    const newMatch = await apiRequest("/open-matches", {
      method: "POST",
      body: JSON.stringify({
        hostId: currentUser.id,
        hostName: currentUser.name,
        hostAvatar: currentUser.avatar,
        venueId,
        venueName,
        courtName,
        sport,
        date,
        timeSlot,
        totalCost,
        totalSlots,
        skillLevel,
        description,
      }),
    });

    setOpenMatches((prev) => [newMatch, ...prev]);
    setIsCreateMatchModalOpen(false);
    showToast(
      "Open match posted! Solo players can now join and pay their share.",
    );
  };

  const joinOpenMatch = async (matchId) => {
    if (!currentUser) throw new Error("Please login to join this match.");

    const updatedMatch = await apiRequest(`/open-matches/${matchId}/join`, {
      method: "POST",
      body: JSON.stringify({
        userId: currentUser.id,
        userName: currentUser.name,
      }),
    });

    setOpenMatches((prev) =>
      prev.map((m) => (m.id === matchId ? updatedMatch : m)),
    );
    showToast("Successfully joined open match & paid fractional share!");
  };

  const approveFacility = async (venueId, comments = "") => {
    const updatedVenue = await apiRequest(`/venues/${venueId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: "Approved", comments }),
    });

    setVenues((prev) => prev.map((v) => (v.id === venueId ? updatedVenue : v)));
    showToast("Facility registration approved!");
  };

  const rejectFacility = async (venueId, comments = "") => {
    const updatedVenue = await apiRequest(`/venues/${venueId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: "Rejected", comments }),
    });

    setVenues((prev) => prev.map((v) => (v.id === venueId ? updatedVenue : v)));
    showToast("Facility registration rejected.", "info");
  };

  const toggleUserBan = async (userId) => {
    const currentUserRecord = users.find((user) => user.id === userId);
    const nextStatus =
      currentUserRecord?.status === "Active" ? "Banned" : "Active";

    const updatedUser = await apiRequest(`/users/${userId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: nextStatus }),
    });

    setUsers((prev) => prev.map((u) => (u.id === userId ? updatedUser : u)));
    showToast(`User ${updatedUser.name} is now ${nextStatus}`);
  };

  const addFacility = async (facilityData) => {
    const newFacility = await apiRequest("/venues", {
      method: "POST",
      body: JSON.stringify({
        ...facilityData,
        ownerId: currentUser?.id || "u2",
        status: currentUser?.role === "Admin" ? "Approved" : "Pending",
      }),
    });

    setVenues((prev) => [newFacility, ...prev]);
    showToast(
      currentUser?.role === "Admin"
        ? "Facility added & approved!"
        : "Facility submitted for Admin approval!",
    );
  };

  const addCourt = async (courtData) => {
    const newCourt = await apiRequest("/courts", {
      method: "POST",
      body: JSON.stringify({
        ...courtData,
        status: "Available",
      }),
    });

    setCourts((prev) => [...prev, newCourt]);
    showToast("New court added to facility!");
  };

  const blockCourtSlot = (courtId, timeSlot) => {
    setCourts((prev) =>
      prev.map((c) => {
        if (c.id === courtId) {
          const blockedSlots = c.blockedSlots || [];
          const isBlocked = blockedSlots.includes(timeSlot);
          const updated = isBlocked
            ? blockedSlots.filter((s) => s !== timeSlot)
            : [...blockedSlots, timeSlot];
          showToast(
            isBlocked
              ? `Unblocked slot ${timeSlot}`
              : `Blocked slot ${timeSlot} for maintenance`,
          );
          return { ...c, blockedSlots: updated };
        }
        return c;
      }),
    );
  };

  return (
    <AppContext.Provider
      value={{
        venues,
        courts,
        openMatches,
        bookings,
        users,
        reports,
        currentUser,
        globalStats,
        ownerAnalytics,
        setCurrentUser,
        login,
        startRegistration,
        completeOTPVerification,
        logout,
        switchRole,
        isOTPModalOpen,
        setIsOTPModalOpen,
        pendingOTPUser,
        activeSplitModalBooking,
        setActiveSplitModalBooking,
        isCreateMatchModalOpen,
        setIsCreateMatchModalOpen,
        toastMessage,
        showToast,
        addBooking,
        cancelBooking,
        updateSplitPayStatus,
        createOpenMatch,
        joinOpenMatch,
        approveFacility,
        rejectFacility,
        toggleUserBan,
        addFacility,
        addCourt,
        blockCourtSlot,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
