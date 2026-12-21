import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  initialBookings,
  initialCourts,
  initialGlobalStats,
  initialOpenMatches,
  initialOwnerAnalytics,
  initialReports,
  initialUsers,
  initialVenues,
} from "../data/mockDatabase";

const configuredApiBase = import.meta.env.VITE_API_BASE_URL?.trim();
const API_BASE = configuredApiBase?.replace(/\/+$/, "") || "/api";

const AppContext = createContext(null);

// Registered by AppProvider so any 401 (expired/invalid session) clears
// the stored session and prompts sign-in instead of failing silently.
let onUnauthorized = null;

const apiRequest = async (endpoint, options = {}) => {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("quickcourt_token")
      : null;
  const { headers: optionHeaders, ...requestOptions } = options;

  let response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      ...requestOptions,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(optionHeaders || {}),
      },
    });
  } catch {
    throw new Error("Unable to reach the QuickCourt server. Please try again.");
  }

  const text = await response.text();
  let payload = null;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = text;
  }

  if (!response.ok) {
    const error = new Error(payload?.message || "Request failed");
    error.status = response.status;
    const isAuthEndpoint =
      endpoint.startsWith("/auth/login") ||
      endpoint.startsWith("/auth/register");
    if (response.status === 401 && token && !isAuthEndpoint) {
      onUnauthorized?.();
    }
    throw error;
  }
  return payload;
};

export const AppProvider = ({ children }) => {
  const [venues, setVenues] = useState(initialVenues);
  const [courts, setCourts] = useState(initialCourts);
  const [openMatches, setOpenMatches] = useState(initialOpenMatches);
  const [bookings, setBookings] = useState(initialBookings);
  const [users, setUsers] = useState(initialUsers);
  const [reports, setReports] = useState(initialReports);
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [globalStats, setGlobalStats] = useState(initialGlobalStats);
  const [ownerAnalytics, setOwnerAnalytics] = useState(initialOwnerAnalytics);
  const [activeSplitModalBooking, setActiveSplitModalBooking] = useState(null);
  const [isCreateMatchModalOpen, setIsCreateMatchModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const toastTimer = useRef(null);

  const showToast = useCallback((message, type = "success") => {
    window.clearTimeout(toastTimer.current);
    setToastMessage({ message, type, id: Date.now() });
    toastTimer.current = window.setTimeout(() => setToastMessage(null), 4200);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  useEffect(() => {
    onUnauthorized = () => {
      localStorage.removeItem("quickcourt_token");
      setCurrentUser(null);
      showToast("Session expired. Please sign in again.", "error");
    };
    return () => {
      onUnauthorized = null;
    };
  }, [showToast]);

  const refreshData = useCallback(async (user = null) => {
    const requests = [
      ["venues", apiRequest("/venues")],
      ["courts", apiRequest("/courts")],
      ["openMatches", apiRequest("/open-matches")],
      ["bookings", apiRequest("/bookings")],
    ];
    if (user?.role === "Admin") {
      requests.push(
        ["users", apiRequest("/users")],
        ["reports", apiRequest("/reports")],
        ["stats", apiRequest("/admin/stats")],
      );
    }

    const settled = await Promise.allSettled(
      requests.map(([, promise]) => promise),
    );
    const data = {};
    let failures = 0;
    settled.forEach((result, index) => {
      const key = requests[index][0];
      if (result.status === "fulfilled") data[key] = result.value;
      else failures += 1;
    });

    if (Array.isArray(data.venues)) setVenues(data.venues);
    if (Array.isArray(data.courts)) setCourts(data.courts);
    if (Array.isArray(data.openMatches)) setOpenMatches(data.openMatches);
    if (Array.isArray(data.bookings)) setBookings(data.bookings);
    if (user?.role === "Admin") {
      if (Array.isArray(data.users)) setUsers(data.users);
      if (Array.isArray(data.reports)) setReports(data.reports);
      if (data.stats) {
        setGlobalStats((previous) => ({ ...previous, ...data.stats }));
      }
    } else {
      setUsers(initialUsers);
      setReports([]);
    }
    if (Array.isArray(data.bookings)) {
      setOwnerAnalytics((previous) => ({
        ...previous,
        totalBookings: data.bookings.length,
      }));
    }
    if (failures === requests.length) {
      console.warn("QuickCourt API unreachable; showing starter venue data.");
    }
    return data;
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      let authenticatedUser = null;
      const storedToken = localStorage.getItem("quickcourt_token");
      if (storedToken) {
        try {
          const authResult = await apiRequest("/auth/me");
          authenticatedUser = authResult?.user || null;
          if (!cancelled) setCurrentUser(authenticatedUser);
        } catch {
          localStorage.removeItem("quickcourt_token");
          if (!cancelled) setCurrentUser(null);
        }
      }
      if (!cancelled) setIsAuthLoading(false);
      if (!cancelled) await refreshData(authenticatedUser);
    };

    loadData();
    return () => {
      cancelled = true;
    };
  }, [refreshData]);

  const login = async (email, password) => {
    const result = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: email.trim(), password }),
    });
    localStorage.setItem("quickcourt_token", result.token);
    setCurrentUser(result.user);
    await refreshData(result.user);
    showToast(`Welcome back, ${result.user.name}!`);
    return result.user;
  };

  const register = async (userData) => {
    const result = await apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: userData.name.trim(),
        email: userData.email.trim(),
        password: userData.password,
        role: userData.role === "Facility Owner" ? "Facility Owner" : "User",
        phone: userData.phone || "",
        avatar: userData.avatar,
        favoriteSports: userData.favoriteSports || ["Cricket", "Badminton"],
      }),
    });
    localStorage.setItem("quickcourt_token", result.token);
    setCurrentUser(result.user);
    await refreshData(result.user);
    showToast("Registration successful. Welcome to QuickCourt!");
    return result.user;
  };

  const logout = async () => {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch {
      // Local sign-out should still complete if the network is unavailable.
    }
    localStorage.removeItem("quickcourt_token");
    setCurrentUser(null);
    await refreshData(null);
    showToast("Signed out successfully.", "info");
  };

  const runMutation = async (operation, { rethrow = false } = {}) => {
    try {
      return await operation();
    } catch (error) {
      showToast(
        error.message || "Something went wrong. Please try again.",
        "error",
      );
      if (rethrow) throw error;
      return null;
    }
  };

  const addBooking = async (bookingData) => {
    if (!currentUser) throw new Error("You must be logged in to book a court.");
    return runMutation(
      async () => {
        const newBooking = await apiRequest("/bookings", {
          method: "POST",
          body: JSON.stringify(bookingData),
        });
        setBookings((previous) => [newBooking, ...previous]);
        showToast(`Booking confirmed for ${newBooking.courtName}!`);
        return newBooking;
      },
      { rethrow: true },
    );
  };

  const cancelBooking = async (bookingId) =>
    runMutation(async () => {
      const updated = await apiRequest(`/bookings/${bookingId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Cancelled" }),
      });
      setBookings((previous) =>
        previous.map((booking) =>
          booking.id === bookingId ? updated : booking,
        ),
      );
      showToast("Booking has been cancelled.", "info");
      return updated;
    });

  const updateSplitPayStatus = async (bookingId, playerEmail) =>
    runMutation(async () => {
      const updated = await apiRequest(`/bookings/${bookingId}/split-pay`, {
        method: "PATCH",
        body: JSON.stringify({ email: playerEmail }),
      });
      setBookings((previous) =>
        previous.map((booking) =>
          booking.id === bookingId ? updated : booking,
        ),
      );
      setActiveSplitModalBooking((previous) =>
        previous?.id === bookingId ? updated : previous,
      );
      showToast(`Payment marked as received from ${playerEmail}.`);
      return updated;
    });

  const createOpenMatch = async (matchData) => {
    if (!currentUser) throw new Error("Please log in to create an open match.");
    return runMutation(
      async () => {
        const newMatch = await apiRequest("/open-matches", {
          method: "POST",
          body: JSON.stringify(matchData),
        });
        setOpenMatches((previous) => [newMatch, ...previous]);
        setIsCreateMatchModalOpen(false);
        showToast("Open match posted. Solo players can now join.");
        return newMatch;
      },
      { rethrow: true },
    );
  };

  const joinOpenMatch = async (matchId) => {
    if (!currentUser)
      throw new Error("Please sign in to join open solo matches.");
    return runMutation(
      async () => {
        const updatedMatch = await apiRequest(`/open-matches/${matchId}/join`, {
          method: "POST",
          body: JSON.stringify({}),
        });
        setOpenMatches((previous) =>
          previous.map((match) =>
            match.id === matchId ? updatedMatch : match,
          ),
        );
        showToast("You joined the open match successfully.");
        return updatedMatch;
      },
      { rethrow: true },
    );
  };

  const updateVenueStatus = async (venueId, status, comments) =>
    runMutation(async () => {
      const updatedVenue = await apiRequest(`/venues/${venueId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status, comments }),
      });
      setVenues((previous) =>
        previous.map((venue) => (venue.id === venueId ? updatedVenue : venue)),
      );
      showToast(
        status === "Approved"
          ? "Facility registration approved."
          : "Facility registration rejected.",
        status === "Approved" ? "success" : "info",
      );
      return updatedVenue;
    });

  const approveFacility = (venueId, comments = "") =>
    updateVenueStatus(venueId, "Approved", comments);
  const rejectFacility = (venueId, comments = "") =>
    updateVenueStatus(venueId, "Rejected", comments);

  const toggleUserBan = async (userId) =>
    runMutation(async () => {
      const record = users.find((user) => user.id === userId);
      const nextStatus = record?.status === "Active" ? "Banned" : "Active";
      const updatedUser = await apiRequest(`/users/${userId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      setUsers((previous) =>
        previous.map((user) => (user.id === userId ? updatedUser : user)),
      );
      showToast(`${updatedUser.name} is now ${nextStatus}.`);
      return updatedUser;
    });

  const addFacility = async (facilityData) =>
    runMutation(async () => {
      const newFacility = await apiRequest("/venues", {
        method: "POST",
        body: JSON.stringify(facilityData),
      });
      setVenues((previous) => [newFacility, ...previous]);
      showToast(
        newFacility.status === "Approved"
          ? "Facility added and approved."
          : "Facility submitted for admin approval.",
      );
      return newFacility;
    });

  const updateFacility = async (venueId, updatedData) =>
    runMutation(async () => {
      const updatedVenue = await apiRequest(`/venues/${venueId}`, {
        method: "PUT",
        body: JSON.stringify(updatedData),
      });
      setVenues((previous) =>
        previous.map((venue) => (venue.id === venueId ? updatedVenue : venue)),
      );
      showToast("Facility details updated successfully.");
      return updatedVenue;
    });

  const deleteFacility = async (venueId) =>
    runMutation(async () => {
      await apiRequest(`/venues/${venueId}`, { method: "DELETE" });
      setVenues((previous) => previous.filter((venue) => venue.id !== venueId));
      setCourts((previous) =>
        previous.filter((court) => court.venueId !== venueId),
      );
      showToast("Facility removed from QuickCourt.", "info");
      return true;
    });

  const addCourt = async (courtData) =>
    runMutation(async () => {
      const newCourt = await apiRequest("/courts", {
        method: "POST",
        body: JSON.stringify(courtData),
      });
      setCourts((previous) => [...previous, newCourt]);
      showToast("New court added to the facility.");
      return newCourt;
    });

  const updateCourt = async (courtId, updatedData) =>
    runMutation(async () => {
      const updatedCourt = await apiRequest(`/courts/${courtId}`, {
        method: "PUT",
        body: JSON.stringify(updatedData),
      });
      setCourts((previous) =>
        previous.map((court) => (court.id === courtId ? updatedCourt : court)),
      );
      showToast("Court details updated.");
      return updatedCourt;
    });

  const deleteCourt = async (courtId) =>
    runMutation(async () => {
      await apiRequest(`/courts/${courtId}`, { method: "DELETE" });
      setCourts((previous) => previous.filter((court) => court.id !== courtId));
      showToast("Court removed successfully.", "info");
      return true;
    });

  const blockCourtSlot = async (courtId, timeSlot) =>
    runMutation(async () => {
      const updatedCourt = await apiRequest(`/courts/${courtId}/slots`, {
        method: "PATCH",
        body: JSON.stringify({ timeSlot }),
      });
      const isBlocked = updatedCourt.blockedSlots?.includes(timeSlot);
      setCourts((previous) =>
        previous.map((court) => (court.id === courtId ? updatedCourt : court)),
      );
      showToast(
        isBlocked
          ? `Blocked ${timeSlot} for maintenance.`
          : `Unblocked ${timeSlot}.`,
        "info",
      );
      return updatedCourt;
    });

  const addReport = async (reportData) =>
    runMutation(async () => {
      const newReport = await apiRequest("/reports", {
        method: "POST",
        body: JSON.stringify(reportData),
      });
      if (currentUser?.role === "Admin") {
        setReports((previous) => [newReport, ...previous]);
      }
      showToast("Report submitted to the moderation team.");
      return newReport;
    });

  const resolveReport = async (reportId) =>
    runMutation(async () => {
      const updatedReport = await apiRequest(`/reports/${reportId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Resolved" }),
      });
      setReports((previous) =>
        previous.map((report) =>
          report.id === reportId ? updatedReport : report,
        ),
      );
      showToast("Report resolved and archived.", "info");
      return updatedReport;
    });

  const updateUserProfile = async (updatedData) =>
    runMutation(async () => {
      const result = await apiRequest("/auth/me", {
        method: "PATCH",
        body: JSON.stringify(updatedData),
      });
      // Never null the session on a malformed/empty response: fall back
      // to merging the edits into the user we already have.
      const updatedUser =
        result?.user ||
        (currentUser ? { ...currentUser, ...updatedData } : null);
      if (!updatedUser) {
        throw new Error("Profile update failed. Please try again.");
      }
      setCurrentUser(updatedUser);
      setUsers((previous) =>
        previous.map((user) =>
          user.id === updatedUser.id ? updatedUser : user,
        ),
      );
      showToast("Profile information updated successfully.");
      return updatedUser;
    });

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
        isAuthLoading,
        globalStats,
        ownerAnalytics,
        setCurrentUser,
        updateUserProfile,
        login,
        register,
        logout,
        refreshData,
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
        updateFacility,
        deleteFacility,
        addCourt,
        updateCourt,
        deleteCourt,
        blockCourtSlot,
        addReport,
        resolveReport,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};
