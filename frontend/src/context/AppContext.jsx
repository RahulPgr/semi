import React, { createContext, useContext, useState, useEffect } from "react";
import {
  initialVenues,
  initialCourts,
  initialOpenMatches,
  initialBookings,
  initialUsers,
  initialReports,
  initialGlobalStats,
  initialOwnerAnalytics,
} from "../data/mockDatabase";

const API_BASE_CANDIDATES = [
  import.meta.env.VITE_API_BASE_URL,
  "http://localhost:3001/api",
].filter(Boolean);

const AppContext = createContext();

const apiRequest = async (endpoint, options = {}) => {
  let lastError = null;
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("quickcourt_token")
      : null;

  const defaultHeaders = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  for (const apiBase of API_BASE_CANDIDATES) {
    try {
      const response = await fetch(`${apiBase}${endpoint}`, {
        headers: {
          ...defaultHeaders,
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
      // Check active token first
      const storedToken = localStorage.getItem("quickcourt_token");
      if (storedToken) {
        try {
          const authResult = await apiRequest("/auth/me");
          if (!cancelled && authResult?.user) {
            setCurrentUser(authResult.user);
          }
        } catch (err) {
          if (storedToken.startsWith("mock_token_")) {
            const userId = storedToken.replace("mock_token_", "");
            const mockUser = initialUsers.find((u) => u.id === userId);
            if (mockUser && !cancelled) {
              setCurrentUser(mockUser);
              setIsAuthLoading(false);
              return;
            }
          }
          localStorage.removeItem("quickcourt_token");
          if (!cancelled) setCurrentUser(null);
        }
      } else {
        if (!cancelled) setCurrentUser(null);
      }
      setIsAuthLoading(false);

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

        if (Array.isArray(venuesData)) setVenues(venuesData);
        if (Array.isArray(courtsData)) setCourts(courtsData);
        if (Array.isArray(matchesData)) setOpenMatches(matchesData);
        if (Array.isArray(bookingsData)) setBookings(bookingsData);
        if (Array.isArray(usersData)) setUsers(usersData);
        if (Array.isArray(reportsData)) setReports(reportsData);
        if (statsData) {
          setGlobalStats({
            ...initialGlobalStats,
            ...(statsData || {}),
            totalUsers:
              statsData?.totalUsers ??
              usersData?.length ??
              initialGlobalStats.totalUsers,
            totalOwners:
              statsData?.totalOwners ??
              usersData?.filter((u) => u.role === "Facility Owner").length ??
              initialGlobalStats.totalOwners,
            totalBookings:
              statsData?.totalBookings ??
              bookingsData?.length ??
              initialGlobalStats.totalBookings,
            totalMatches:
              statsData?.totalMatches ??
              matchesData?.length ??
              initialGlobalStats.totalMatches,
            activeUsers:
              statsData?.activeUsers ??
              usersData?.filter((u) => u.status === "Active").length ??
              initialGlobalStats.activeUsers,
          });
        }
        setOwnerAnalytics((prev) => ({
          ...prev,
          totalBookings: bookingsData?.length || prev.totalBookings,
        }));
      } catch (error) {
        if (!cancelled) {
          console.warn(
            "Backend API unreachable, using client mock dataset:",
            error.message,
          );
        }
      }
    };

    loadData();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (email, password) => {
    try {
      const result = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      if (result.token) {
        localStorage.setItem("quickcourt_token", result.token);
      }
      setCurrentUser(result.user);
      showToast(`Welcome back, ${result.user.name}!`);
      return result.user;
    } catch (err) {
      const matchedUser = users.find(
        (u) => u.email.toLowerCase() === email.toLowerCase(),
      );
      if (matchedUser) {
        setCurrentUser(matchedUser);
        localStorage.setItem(
          "quickcourt_token",
          `mock_token_${matchedUser.id}`,
        );
        showToast(`Welcome back, ${matchedUser.name}!`);
        return matchedUser;
      }
      throw err;
    }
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

    let newUser;
    try {
      const result = await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name: pendingOTPUser.name,
          email: pendingOTPUser.email,
          password: pendingOTPUser.password,
          role: pendingOTPUser.role || "User",
          phone: pendingOTPUser.phone || "+1 555-0100",
          avatar: pendingOTPUser.avatar,
          favoriteSports: pendingOTPUser.favoriteSports || [
            "Cricket",
            "Badminton",
          ],
        }),
      });

      if (result.token) {
        localStorage.setItem("quickcourt_token", result.token);
      }
      newUser = result.user;
    } catch (err) {
      newUser = {
        id: `u_${Date.now()}`,
        name: pendingOTPUser.name,
        email: pendingOTPUser.email,
        role: pendingOTPUser.role || "User",
        phone: pendingOTPUser.phone || "+1 555-0100",
        avatar: pendingOTPUser.avatar,
        status: "Active",
        favoriteSports: pendingOTPUser.favoriteSports || [
          "Cricket",
          "Badminton",
        ],
      };
      localStorage.setItem("quickcourt_token", `mock_token_${newUser.id}`);
    }

    setUsers((prev) => [newUser, ...prev]);
    setCurrentUser(newUser);
    setPendingOTPUser(null);
    setIsOTPModalOpen(false);
    showToast("Registration successful & account created!");
  };

  const logout = async () => {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch (e) {
      // ignore logout network errors
    }
    localStorage.removeItem("quickcourt_token");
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

    let newBooking;
    try {
      newBooking = await apiRequest("/bookings", {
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
    } catch (err) {
      const perPlayerPrice = splitPay
        ? Number((totalPrice / (splitEmails.length + 1)).toFixed(2))
        : totalPrice;
      newBooking = {
        id: `b_${Date.now()}`,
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
        status: "Confirmed",
        bookingCategory: splitPay ? "Split-Pay" : "Standard",
        isSplitPay: splitPay,
        splitPlayers: splitPay
          ? splitEmails.map((e) => ({
              email: e,
              status: "Pending Share",
              amount: perPlayerPrice,
            }))
          : [],
        createdAt: new Date().toISOString().split("T")[0],
      };
    }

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

    let newMatch;
    try {
      newMatch = await apiRequest("/open-matches", {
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
    } catch (err) {
      const perPlayerPrice = Number((totalCost / totalSlots).toFixed(2));
      newMatch = {
        id: `m_${Date.now()}`,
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
        perPlayerPrice,
        totalSlots,
        filledSlots: 1,
        participants: [
          { userId: currentUser.id, name: currentUser.name, paid: true },
        ],
        players: [
          {
            userId: currentUser.id,
            name: currentUser.name,
            avatar: currentUser.avatar,
            status: "Host (Paid)",
          },
        ],
        skillLevel,
        status: "Open",
        description,
        createdAt: new Date().toISOString().split("T")[0],
      };
    }

    const perPlayerPrice = Number((totalCost / totalSlots).toFixed(2));
    const hostBooking = {
      id: `b_match_${newMatch.id}`,
      userId: currentUser.id,
      userName: currentUser.name,
      userEmail: currentUser.email,
      venueId,
      venueName,
      courtName: `${courtName} (Solo Host)`,
      sport,
      date,
      timeSlot,
      totalPrice: perPlayerPrice,
      status: "Confirmed",
      bookingCategory: "Solo",
      isSoloMatch: true,
      isSplitPay: false,
      splitPlayers: [],
      createdAt: new Date().toISOString().split("T")[0],
    };

    setOpenMatches((prev) => [newMatch, ...prev]);
    setBookings((prev) => [hostBooking, ...prev]);
    setIsCreateMatchModalOpen(false);
    showToast(
      "Open match posted! Solo players can now join and pay their share.",
    );
  };

  const joinOpenMatch = async (matchId) => {
    if (!currentUser)
      throw new Error("Please sign in to join open solo matches.");

    let updatedMatch;
    try {
      updatedMatch = await apiRequest(`/open-matches/${matchId}/join`, {
        method: "POST",
        body: JSON.stringify({
          userId: currentUser.id,
          userName: currentUser.name,
        }),
      });
    } catch (err) {
      const targetMatch = openMatches.find((m) => m.id === matchId);
      if (!targetMatch) throw new Error("Match not found");
      const updatedParticipants = [
        ...(targetMatch.participants || []),
        { userId: currentUser.id, name: currentUser.name, paid: true },
      ];
      const updatedPlayers = [
        ...(targetMatch.players || []),
        {
          userId: currentUser.id,
          name: currentUser.name,
          avatar: currentUser.avatar,
          status: "Joined",
        },
      ];
      const filledSlots = targetMatch.filledSlots + 1;
      updatedMatch = {
        ...targetMatch,
        filledSlots,
        participants: updatedParticipants,
        players: updatedPlayers,
        status: filledSlots >= targetMatch.totalSlots ? "Filled" : "Open",
      };
    }

    const matchBooking = {
      id: `b_join_${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      userEmail: currentUser.email,
      venueId: updatedMatch.venueId,
      venueName: updatedMatch.venueName,
      courtName: `${updatedMatch.courtName} (Solo RSVP)`,
      sport: updatedMatch.sport,
      date: updatedMatch.date,
      timeSlot: updatedMatch.timeSlot,
      totalPrice: updatedMatch.perPlayerPrice,
      status: "Confirmed",
      bookingCategory: "Solo",
      isSoloMatch: true,
      isSplitPay: false,
      splitPlayers: [],
      createdAt: new Date().toISOString().split("T")[0],
    };

    setOpenMatches((prev) =>
      prev.map((m) => (m.id === matchId ? updatedMatch : m)),
    );
    setBookings((prev) => [matchBooking, ...prev]);
    showToast("Successfully joined open match & paid fractional share!");
  };

  const approveFacility = async (venueId, comments = "") => {
    let updatedVenue;
    try {
      updatedVenue = await apiRequest(`/venues/${venueId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Approved", comments }),
      });
    } catch (err) {
      const existing = venues.find((v) => v.id === venueId);
      updatedVenue = existing
        ? { ...existing, status: "Approved", adminComments: comments }
        : { id: venueId, status: "Approved" };
    }

    setVenues((prev) => prev.map((v) => (v.id === venueId ? updatedVenue : v)));
    showToast("Facility registration approved!");
  };

  const rejectFacility = async (venueId, comments = "") => {
    let updatedVenue;
    try {
      updatedVenue = await apiRequest(`/venues/${venueId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Rejected", comments }),
      });
    } catch (err) {
      const existing = venues.find((v) => v.id === venueId);
      updatedVenue = existing
        ? { ...existing, status: "Rejected", adminComments: comments }
        : { id: venueId, status: "Rejected" };
    }

    setVenues((prev) => prev.map((v) => (v.id === venueId ? updatedVenue : v)));
    showToast("Facility registration rejected.", "info");
  };

  const toggleUserBan = async (userId) => {
    const currentUserRecord = users.find((user) => user.id === userId);
    const nextStatus =
      currentUserRecord?.status === "Active" ? "Banned" : "Active";

    let updatedUser;
    try {
      updatedUser = await apiRequest(`/users/${userId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
    } catch (err) {
      updatedUser = currentUserRecord
        ? { ...currentUserRecord, status: nextStatus }
        : { id: userId, status: nextStatus, name: "User" };
    }

    setUsers((prev) => prev.map((u) => (u.id === userId ? updatedUser : u)));
    showToast(`User ${updatedUser.name} is now ${nextStatus}`);
  };

  const addFacility = async (facilityData) => {
    let newFacility;
    try {
      newFacility = await apiRequest("/venues", {
        method: "POST",
        body: JSON.stringify({
          ...facilityData,
          ownerId: currentUser?.id || "u2",
          status: currentUser?.role === "Admin" ? "Approved" : "Pending",
        }),
      });
    } catch (err) {
      newFacility = {
        id: `v_${Date.now()}`,
        ...facilityData,
        ownerId: currentUser?.id || "u2",
        status: currentUser?.role === "Admin" ? "Approved" : "Pending",
        rating: 5.0,
        reviewsCount: 1,
      };
    }

    setVenues((prev) => [newFacility, ...prev]);
    showToast(
      currentUser?.role === "Admin"
        ? "Facility added & approved!"
        : "Facility submitted for Admin approval!",
    );
  };

  const addCourt = async (courtData) => {
    let newCourt;
    try {
      newCourt = await apiRequest("/courts", {
        method: "POST",
        body: JSON.stringify({
          ...courtData,
          status: "Available",
        }),
      });
    } catch (err) {
      newCourt = {
        id: `c_${Date.now()}`,
        ...courtData,
        status: "Available",
      };
    }

    setCourts((prev) => [...prev, newCourt]);
    showToast("New court added to facility!");
  };

  const updateFacility = async (venueId, updatedData) => {
    let updatedVenue;
    try {
      updatedVenue = await apiRequest(`/venues/${venueId}`, {
        method: "PUT",
        body: JSON.stringify(updatedData),
      });
    } catch (err) {
      const existing = venues.find((v) => v.id === venueId);
      updatedVenue = existing ? { ...existing, ...updatedData } : updatedData;
    }

    setVenues((prev) => prev.map((v) => (v.id === venueId ? updatedVenue : v)));
    showToast("Facility details updated successfully!");
  };

  const deleteFacility = async (venueId) => {
    try {
      await apiRequest(`/venues/${venueId}`, { method: "DELETE" });
    } catch (err) {
      // client fallback
    }

    setVenues((prev) => prev.filter((v) => v.id !== venueId));
    setCourts((prev) => prev.filter((c) => c.venueId !== venueId));
    showToast("Facility removed from platform.", "info");
  };

  const updateCourt = async (courtId, updatedData) => {
    let updatedCourt;
    try {
      updatedCourt = await apiRequest(`/courts/${courtId}`, {
        method: "PUT",
        body: JSON.stringify(updatedData),
      });
    } catch (err) {
      const existing = courts.find((c) => c.id === courtId);
      updatedCourt = existing ? { ...existing, ...updatedData } : updatedData;
    }

    setCourts((prev) => prev.map((c) => (c.id === courtId ? updatedCourt : c)));
    showToast("Court details updated!");
  };

  const deleteCourt = async (courtId) => {
    try {
      await apiRequest(`/courts/${courtId}`, { method: "DELETE" });
    } catch (err) {
      // client fallback
    }

    setCourts((prev) => prev.filter((c) => c.id !== courtId));
    showToast("Court removed successfully.", "info");
  };

  const blockCourtSlot = async (courtId, timeSlot) => {
    try {
      await apiRequest(`/courts/${courtId}/slots`, {
        method: "PATCH",
        body: JSON.stringify({ timeSlot }),
      });
    } catch (err) {
      // fallback
    }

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

  const addReport = async (reportData) => {
    let newReport;
    try {
      newReport = await apiRequest("/reports", {
        method: "POST",
        body: JSON.stringify(reportData),
      });
    } catch (err) {
      newReport = {
        id: `r_${Date.now()}`,
        reporterName: currentUser?.name || "Anonymous Player",
        targetType: reportData.targetType || "Facility",
        targetName: reportData.targetName,
        reason: reportData.reason,
        status: "Pending Review",
        date: new Date().toISOString().split("T")[0],
      };
    }

    setReports((prev) => [newReport, ...prev]);
    showToast("Report submitted to Admin moderation team.");
  };

  const resolveReport = async (reportId) => {
    let updatedReport;
    try {
      updatedReport = await apiRequest(`/reports/${reportId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Resolved" }),
      });
    } catch (err) {
      const existing = reports.find((r) => r.id === reportId);
      updatedReport = existing
        ? { ...existing, status: "Resolved" }
        : { id: reportId, status: "Resolved" };
    }

    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? updatedReport : r)),
    );
    showToast("Report resolved & archived.", "info");
  };

  const updateUserProfile = (updatedData) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...updatedData };
    setCurrentUser(updated);
    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? updated : u)),
    );
    showToast("Profile information updated successfully!");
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
        isAuthLoading,
        globalStats,
        ownerAnalytics,
        setCurrentUser,
        updateUserProfile,
        login,
        startRegistration,
        completeOTPVerification,
        logout,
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

export const useApp = () => useContext(AppContext);
