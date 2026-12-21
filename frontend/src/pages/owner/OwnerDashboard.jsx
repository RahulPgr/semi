import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { localDateString, todayLocal } from "../../utils/dateUtils";
import {
  SimpleBarChart,
  PeakHoursHeatmap,
  SportsPopularityChart,
} from "../../components/SimpleChart";
import {
  Store,
  Calendar,
  Lock,
  Plus,
  Edit,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  X,
} from "lucide-react";

export const OwnerDashboard = () => {
  const {
    venues,
    courts,
    bookings,
    currentUser,
    addFacility,
    updateFacility,
    deleteFacility,
    addCourt,
    updateCourt,
    deleteCourt,
    blockCourtSlot,
    showToast,
  } = useApp();

  const ownerVenues = venues.filter(
    (venue) =>
      currentUser?.role === "Admin" || venue.ownerId === currentUser?.id,
  );
  const [activeVenueId, setActiveVenueId] = useState(ownerVenues[0]?.id || "");
  const [activeTabSection, setActiveTabSection] = useState("analytics"); // 'analytics', 'calendar', 'courts', 'slots'
  const [trendTimeframe, setTrendTimeframe] = useState("Daily"); // 'Daily', 'Weekly', 'Monthly'
  const [calendarDate, setCalendarDate] = useState(todayLocal());

  // Modals
  const [isAddFacilityModalOpen, setIsAddFacilityModalOpen] = useState(false);
  const [isEditFacilityModalOpen, setIsEditFacilityModalOpen] = useState(false);
  const [isAddCourtModalOpen, setIsAddCourtModalOpen] = useState(false);
  const [editingCourt, setEditingCourt] = useState(null);

  // New/Edit Facility Form
  const [facName, setFacName] = useState("");
  const [facLocation, setFacLocation] = useState("");
  const [facDesc, setFacDesc] = useState("");
  const [facPrice, setFacPrice] = useState(40);
  const [facSports, setFacSports] = useState(["Badminton"]);

  // New/Edit Court Form
  const [courtNameInput, setCourtNameInput] = useState("");
  const [courtSportInput, setCourtSportInput] = useState("Badminton");
  const [courtPriceInput, setCourtPriceInput] = useState(35);

  const activeVenue =
    ownerVenues.find((v) => v.id === activeVenueId) || ownerVenues[0];
  const activeCourtsList = activeVenue
    ? courts.filter((c) => c.venueId === activeVenue.id)
    : [];
  const activeVenueBookings = activeVenue
    ? bookings.filter((b) => b.venueId === activeVenue.id)
    : [];

  const recordedBookings = activeVenueBookings.filter(
    (booking) => booking.status !== "Cancelled",
  );
  const revenueFor = (predicate) =>
    recordedBookings
      .filter(predicate)
      .reduce((sum, booking) => sum + Number(booking.totalPrice || 0), 0);
  const dailyTrendsData = Array.from({ length: 7 }, (_, offset) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - offset));
    const key = localDateString(date);
    return {
      day: date.toLocaleDateString(undefined, { weekday: "short" }),
      revenue: revenueFor((booking) => booking.date === key),
    };
  });
  const weeklyTrendsData = Array.from({ length: 4 }, (_, offset) => {
    const end = new Date();
    end.setDate(end.getDate() - (3 - offset) * 7);
    const start = new Date(end);
    start.setDate(start.getDate() - 6);
    const startKey = localDateString(start);
    const endKey = localDateString(end);
    return {
      day: `Week ${offset + 1}`,
      revenue: revenueFor(
        (booking) => booking.date >= startKey && booking.date <= endKey,
      ),
    };
  });
  const monthlyTrendsData = Array.from({ length: 6 }, (_, offset) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (5 - offset), 1);
    const key = localDateString(date).slice(0, 7);
    return {
      day: date.toLocaleDateString(undefined, { month: "short" }),
      revenue: revenueFor((booking) => booking.date?.startsWith(key)),
    };
  });
  const activeTrendData =
    trendTimeframe === "Weekly"
      ? weeklyTrendsData
      : trendTimeframe === "Monthly"
        ? monthlyTrendsData
        : dailyTrendsData;
  const peakHoursData = [
    ["06-09 AM", 6, 9],
    ["09-12 PM", 9, 12],
    ["12-04 PM", 12, 16],
    ["04-08 PM", 16, 20],
    ["08-11 PM", 20, 23],
  ].map(([hour, startHour, endHour]) => {
    const count = recordedBookings.filter((booking) => {
      const hourValue = Number(booking.timeSlot?.slice(0, 2));
      return hourValue >= startHour && hourValue < endHour;
    }).length;
    return {
      hour,
      occupancy: `${recordedBookings.length ? Math.round((count / recordedBookings.length) * 100) : 0}%`,
    };
  });
  const courtRevenueData = activeCourtsList.map((court) => ({
    label: court.name.split(" ").slice(0, 2).join(" "),
    revenue: revenueFor((booking) => booking.courtName === court.name),
  }));
  const sportsDemandData = (activeVenue?.sports || []).map((name) => {
    const count = recordedBookings.filter(
      (booking) => booking.sport === name,
    ).length;
    return {
      name,
      percentage: recordedBookings.length
        ? Math.round((count / recordedBookings.length) * 100)
        : 0,
    };
  });

  const handleOpenEditFacility = () => {
    if (!activeVenue) return;
    setFacName(activeVenue.name || "");
    setFacLocation(activeVenue.address || "");
    setFacDesc(activeVenue.description || "");
    setFacPrice(activeVenue.startingPrice || 40);
    setFacSports(activeVenue.sports || ["Badminton"]);
    setIsEditFacilityModalOpen(true);
  };

  const handleUpdateFacility = (e) => {
    e.preventDefault();
    if (!facName.trim() || !facLocation.trim() || !activeVenue) return;
    if (!(parseFloat(facPrice) > 0)) {
      showToast("Starting price must be greater than zero.", "error");
      return;
    }
    updateFacility(activeVenue.id, {
      name: facName,
      address: facLocation,
      shortLocation: facLocation.split(",")[0],
      description: facDesc,
      sports: facSports,
      startingPrice: parseFloat(facPrice),
    });
    setIsEditFacilityModalOpen(false);
  };

  const handleDeleteFacility = () => {
    if (!activeVenue) return;
    if (
      window.confirm(
        `Are you sure you want to delete ${activeVenue.name}? This will remove all associated courts.`,
      )
    ) {
      deleteFacility(activeVenue.id);
      setActiveVenueId(
        ownerVenues.find((v) => v.id !== activeVenue.id)?.id || "",
      );
    }
  };

  const handleOpenEditCourt = (court) => {
    setEditingCourt(court);
    setCourtNameInput(court.name);
    setCourtSportInput(court.sport);
    setCourtPriceInput(court.pricePerHour);
  };

  const handleUpdateCourt = (e) => {
    e.preventDefault();
    if (!courtNameInput.trim() || !editingCourt) return;
    if (!(parseFloat(courtPriceInput) > 0)) {
      showToast("Court price must be greater than zero.", "error");
      return;
    }
    updateCourt(editingCourt.id, {
      name: courtNameInput,
      sport: courtSportInput,
      pricePerHour: parseFloat(courtPriceInput),
    });
    setEditingCourt(null);
  };

  const handleDeleteCourt = (courtId, courtName) => {
    if (window.confirm(`Are you sure you want to remove ${courtName}?`)) {
      deleteCourt(courtId);
    }
  };

  const handleCreateFacility = (e) => {
    e.preventDefault();
    if (!facName.trim() || !facLocation.trim()) return;
    if (!(parseFloat(facPrice) > 0)) {
      showToast("Starting price must be greater than zero.", "error");
      return;
    }
    addFacility({
      name: facName,
      address: facLocation,
      shortLocation: facLocation.split(",")[0],
      description: facDesc || "Premier sports facility with modern amenities.",
      sports: facSports,
      startingPrice: parseFloat(facPrice),
      image:
        "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=1200&h=800&q=82",
      amenities: ["Air Conditioned", "WiFi", "Parking"],
      operatingHours: "06:00 AM - 11:00 PM",
      photos: [
        "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=1200&h=800&q=82",
      ],
    });
    setIsAddFacilityModalOpen(false);
  };

  const handleCreateCourt = (e) => {
    e.preventDefault();
    if (!courtNameInput.trim() || !activeVenue) return;
    if (!(parseFloat(courtPriceInput) > 0)) {
      showToast("Court price must be greater than zero.", "error");
      return;
    }
    addCourt({
      venueId: activeVenue.id,
      name: courtNameInput,
      sport: courtSportInput,
      pricePerHour: parseFloat(courtPriceInput),
      operatingHours: "06:00 - 23:00",
    });
    setIsAddCourtModalOpen(false);
    setCourtNameInput("");
  };

  const totalEarnings = activeVenueBookings.reduce(
    (sum, b) =>
      b.status === "Confirmed" || b.status === "Completed"
        ? sum + Number(b.totalPrice || 0)
        : sum,
    0,
  );

  return (
    <div
      className="container animate-fade"
      style={{ paddingTop: "2.5rem", paddingBottom: "4rem" }}
    >
      {/* Header & Venue Switcher */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
          marginBottom: "2rem",
        }}
      >
        <div>
          <div className="badge badge-cyan" style={{ marginBottom: "0.4rem" }}>
            <Store size={14} /> Facility Owner Management Center
          </div>
          <h1 style={{ fontSize: "2.2rem", margin: 0 }}>
            Facility & Booking Control
          </h1>
          <p
            style={{
              color: "var(--text-muted)",
              fontSize: "0.9rem",
              marginTop: "0.3rem",
            }}
          >
            Welcome back, {currentUser?.name}. Manage courts, pricing,
            maintenance slots, and analytics.
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
          {activeVenue && (
            <>
              <button
                type="button"
                onClick={handleOpenEditFacility}
                className="btn btn-secondary"
              >
                <Edit size={16} /> Edit Facility Details
              </button>
              <button
                type="button"
                onClick={handleDeleteFacility}
                className="btn btn-outline-danger"
              >
                <Trash2 size={16} /> Delete Facility
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setIsAddFacilityModalOpen(true)}
            className="btn btn-primary"
          >
            <Plus size={16} /> Register New Facility
          </button>
        </div>
      </div>

      {/* Admin Verification Feedback Alert */}
      {activeVenue?.adminComments && (
        <div
          style={{
            background: "rgba(245, 158, 11, 0.1)",
            border: "1px solid rgba(245, 158, 11, 0.3)",
            borderRadius: "var(--radius-md)",
            padding: "1rem 1.2rem",
            marginBottom: "1.5rem",
            display: "flex",
            alignItems: "center",
            gap: "0.8rem",
            color: "#e8a33d",
            fontSize: "0.88rem",
          }}
        >
          <AlertTriangle size={20} />
          <div>
            <strong>Admin Verification Notes for {activeVenue.name}:</strong> "
            {activeVenue.adminComments}"
          </div>
        </div>
      )}

      {/* Facility Switcher Tabs */}
      {ownerVenues.length > 0 && (
        <div
          className="facility-switcher"
          style={{
            display: "flex",
            gap: "0.6rem",
            overflowX: "auto",
            paddingBottom: "0.5rem",
            marginBottom: "1.5rem",
          }}
        >
          {ownerVenues.map((v) => (
            <button
              type="button"
              key={v.id}
              onClick={() => setActiveVenueId(v.id)}
              className={`btn ${activeVenue?.id === v.id ? "btn-accent" : "btn-secondary"}`}
              style={{ fontSize: "0.85rem" }}
            >
              <Store size={14} /> {v.name} ({v.status})
            </button>
          ))}
        </div>
      )}

      {!ownerVenues.length && (
        <div
          className="glass-panel"
          style={{ padding: "1.5rem", marginBottom: "2rem" }}
        >
          <h3 style={{ margin: 0, fontSize: "1.2rem" }}>
            No facilities registered yet.
          </h3>
          <p
            style={{
              color: "var(--text-muted)",
              marginTop: "0.5rem",
              marginBottom: 0,
            }}
          >
            Create your first venue to begin managing bookings and analytics.
          </p>
        </div>
      )}

      {/* Key Stats Cards */}
      <div className="grid-4" style={{ marginBottom: "2rem" }}>
        <div className="glass-panel" style={{ padding: "1.2rem" }}>
          <div
            style={{
              fontSize: "0.8rem",
              color: "var(--text-muted)",
              marginBottom: "0.4rem",
            }}
          >
            Total Bookings
          </div>
          <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "#fff" }}>
            {activeVenueBookings.length}
          </div>
          <div
            style={{
              fontSize: "0.75rem",
              color: "var(--accent-light)",
              marginTop: "0.2rem",
            }}
          >
            Recorded reservations
          </div>
        </div>

        <div className="glass-panel" style={{ padding: "1.2rem" }}>
          <div
            style={{
              fontSize: "0.8rem",
              color: "var(--text-muted)",
              marginBottom: "0.4rem",
            }}
          >
            Active Courts
          </div>
          <div
            style={{
              fontSize: "1.8rem",
              fontWeight: 800,
              color: "var(--accent-secondary)",
            }}
          >
            {activeCourtsList.length}
          </div>
          <div
            style={{
              fontSize: "0.75rem",
              color: "var(--text-muted)",
              marginTop: "0.2rem",
            }}
          >
            Operational
          </div>
        </div>

        <div className="glass-panel" style={{ padding: "1.2rem" }}>
          <div
            style={{
              fontSize: "0.8rem",
              color: "var(--text-muted)",
              marginBottom: "0.4rem",
            }}
          >
            Total Court Revenue
          </div>
          <div
            style={{
              fontSize: "1.8rem",
              fontWeight: 800,
              color: "var(--accent-light)",
            }}
          >
            ${totalEarnings.toLocaleString()}
          </div>
          <div
            style={{
              fontSize: "0.75rem",
              color: "var(--accent-light)",
              marginTop: "0.2rem",
            }}
          >
            Recorded booking revenue
          </div>
        </div>

        <div className="glass-panel" style={{ padding: "1.2rem" }}>
          <div
            style={{
              fontSize: "0.8rem",
              color: "var(--text-muted)",
              marginBottom: "0.4rem",
            }}
          >
            Approval Status
          </div>
          <div
            style={{
              fontSize: "1.2rem",
              fontWeight: 700,
              color:
                activeVenue?.status === "Approved"
                  ? "var(--accent-light)"
                  : "#e8a33d",
            }}
          >
            {activeVenue?.status || "Approved"}
          </div>
          <div
            style={{
              fontSize: "0.75rem",
              color: "var(--text-muted)",
              marginTop: "0.2rem",
            }}
          >
            Platform Listing
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div
        className="subtab-row"
        style={{
          display: "flex",
          gap: "0.6rem",
          borderBottom: "1px solid var(--border-color)",
          paddingBottom: "0.8rem",
          marginBottom: "2rem",
        }}
      >
        <button
          type="button"
          onClick={() => setActiveTabSection("analytics")}
          className={`btn btn-sm ${activeTabSection === "analytics" ? "btn-primary" : "btn-secondary"}`}
        >
          Analytics & Charts
        </button>
        <button
          type="button"
          onClick={() => setActiveTabSection("calendar")}
          className={`btn btn-sm ${activeTabSection === "calendar" ? "btn-primary" : "btn-secondary"}`}
        >
          <Calendar size={14} style={{ marginRight: "0.3rem" }} /> Booking
          Calendar
        </button>
        <button
          type="button"
          onClick={() => setActiveTabSection("courts")}
          className={`btn btn-sm ${activeTabSection === "courts" ? "btn-primary" : "btn-secondary"}`}
        >
          Manage Courts ({activeCourtsList.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTabSection("slots")}
          className={`btn btn-sm ${activeTabSection === "slots" ? "btn-primary" : "btn-secondary"}`}
        >
          Time Slot Maintenance Locker
        </button>
      </div>

      {/* SECTION 1: ANALYTICS & TRENDS CHARTS */}
      {activeTabSection === "analytics" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
          <div className="grid-2">
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "0.5rem",
                }}
              >
                <span
                  style={{
                    fontSize: "0.85rem",
                    color: "var(--text-muted)",
                    fontWeight: 700,
                  }}
                >
                  Select Trend Scale:
                </span>
                <div style={{ display: "flex", gap: "0.3rem" }}>
                  {["Daily", "Weekly", "Monthly"].map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => setTrendTimeframe(tf)}
                      className={`btn btn-sm ${trendTimeframe === tf ? "btn-emerald" : "btn-secondary"}`}
                      style={{ fontSize: "0.75rem", padding: "0.25rem 0.6rem" }}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
              </div>
              <SimpleBarChart
                title={`${trendTimeframe} Booking Activity & Revenue ($)`}
                data={activeTrendData}
                xKey="day"
                yKey="revenue"
                color="#9bc53d"
              />
            </div>
            <PeakHoursHeatmap data={peakHoursData} />
          </div>

          {/* Earnings Summary Chart */}
          <div className="grid-2">
            <SimpleBarChart
              title="Recorded Revenue by Court ($)"
              data={courtRevenueData}
              xKey="label"
              yKey="revenue"
              color="#3aa6a0"
            />
            <SportsPopularityChart data={sportsDemandData} />
          </div>
        </div>
      )}

      {/* SECTION 1.5: BOOKING CALENDAR */}
      {activeTabSection === "calendar" && (
        <div className="glass-panel" style={{ padding: "1.5rem" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "1.5rem",
              flexWrap: "wrap",
              gap: "1rem",
            }}
          >
            <div>
              <h3 style={{ fontSize: "1.3rem", margin: 0 }}>
                Interactive Booking Calendar - {activeVenue?.name}
              </h3>
              <p
                style={{
                  color: "var(--text-muted)",
                  fontSize: "0.85rem",
                  marginTop: "0.2rem",
                }}
              >
                Filter court reservations by selected date
              </p>
            </div>
            <input
              type="date"
              className="form-input"
              value={calendarDate}
              onChange={(e) => setCalendarDate(e.target.value)}
              style={{ width: "auto", fontSize: "0.88rem" }}
            />
          </div>

          <div
            style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            {activeCourtsList.map((court) => {
              const courtBookingsOnDate = activeVenueBookings.filter(
                (b) => b.courtName === court.name || b.courtId === court.id,
              );

              return (
                <div
                  key={court.id}
                  style={{
                    background: "rgba(10, 10, 10, 0.6)",
                    border: "1px solid var(--border-color)",
                    borderRadius: "var(--radius-md)",
                    padding: "1.2rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "0.8rem",
                    }}
                  >
                    <h4
                      style={{
                        fontSize: "1.05rem",
                        margin: 0,
                        color: "var(--accent-secondary)",
                      }}
                    >
                      {court.name} ({court.sport})
                    </h4>
                    <span
                      className="badge badge-cyan"
                      style={{ fontSize: "0.7rem" }}
                    >
                      ${court.pricePerHour}/hr
                    </span>
                  </div>

                  {courtBookingsOnDate.length === 0 ? (
                    <div
                      style={{
                        fontSize: "0.82rem",
                        color: "var(--text-muted)",
                        fontStyle: "italic",
                        padding: "0.5rem 0",
                      }}
                    >
                      No active customer reservations for selected date. Slots
                      open.
                    </div>
                  ) : (
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fill, minmax(220px, 1fr))",
                        gap: "0.6rem",
                      }}
                    >
                      {courtBookingsOnDate.map((b) => (
                        <div
                          key={b.id}
                          style={{
                            background: "rgba(255, 77, 36, 0.12)",
                            border: "1px solid rgba(255, 77, 36, 0.3)",
                            borderRadius: "var(--radius-md)",
                            padding: "0.6rem 0.8rem",
                            fontSize: "0.8rem",
                          }}
                        >
                          <div style={{ fontWeight: 700, color: "#fff" }}>
                            {b.userName}
                          </div>
                          <div
                            style={{
                              color: "var(--accent-light)",
                              marginTop: "0.2rem",
                            }}
                          >
                            {b.timeSlot} • ${b.totalPrice}
                          </div>
                          <div
                            style={{
                              color: "var(--text-muted)",
                              fontSize: "0.72rem",
                              marginTop: "0.1rem",
                            }}
                          >
                            Status: {b.status}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 2: COURT MANAGEMENT PAGE */}
      {activeTabSection === "courts" && (
        <div className="glass-panel" style={{ padding: "1.5rem" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "1.5rem",
            }}
          >
            <h3 style={{ fontSize: "1.3rem", margin: 0 }}>
              Courts in {activeVenue?.name}
            </h3>
            <button
              type="button"
              onClick={() => setIsAddCourtModalOpen(true)}
              className="btn btn-accent btn-sm"
            >
              <Plus size={14} /> Add New Court
            </button>
          </div>

          <div
            style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            {activeCourtsList.map((court) => (
              <div
                key={court.id}
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "var(--radius-md)",
                  padding: "1rem 1.2rem",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <h4 style={{ fontSize: "1.1rem", margin: 0 }}>
                    {court.name}
                  </h4>
                  <div
                    style={{
                      display: "flex",
                      gap: "0.8rem",
                      fontSize: "0.82rem",
                      color: "var(--text-muted)",
                      marginTop: "0.2rem",
                    }}
                  >
                    <span>
                      Sport:{" "}
                      <strong style={{ color: "#fff" }}>{court.sport}</strong>
                    </span>
                    <span>•</span>
                    <span>
                      Operating Hours:{" "}
                      <strong style={{ color: "#fff" }}>
                        {court.operatingHours}
                      </strong>
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "1.5rem",
                  }}
                >
                  <div style={{ textAlign: "right" }}>
                    <div
                      style={{
                        fontSize: "0.75rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      Price per Hour
                    </div>
                    <div
                      style={{
                        fontSize: "1.3rem",
                        fontWeight: 800,
                        color: "var(--accent-light)",
                      }}
                    >
                      ${court.pricePerHour}/hr
                    </div>
                  </div>

                  <span className="badge badge-emerald">Available</span>

                  <div style={{ display: "flex", gap: "0.4rem" }}>
                    <button
                      type="button"
                      onClick={() => handleOpenEditCourt(court)}
                      className="btn btn-secondary btn-sm"
                      title="Edit Court Details"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCourt(court.id, court.name)}
                      className="btn btn-outline-danger btn-sm"
                      title="Delete Court"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 3: TIME SLOT MANAGEMENT & MAINTENANCE LOCKER */}
      {activeTabSection === "slots" && (
        <div className="glass-panel" style={{ padding: "1.5rem" }}>
          <h3 style={{ fontSize: "1.25rem", marginBottom: "0.4rem" }}>
            Time Slot Maintenance & Availability Locker
          </h3>
          <p
            style={{
              fontSize: "0.85rem",
              color: "var(--text-muted)",
              marginBottom: "1.5rem",
            }}
          >
            Click any time slot below to toggle maintenance block. Blocked slots
            cannot be booked by users.
          </p>

          <div
            style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}
          >
            {activeCourtsList.map((court) => {
              const slots = [
                "06:00 - 07:00",
                "07:00 - 08:00",
                "08:00 - 09:00",
                "17:00 - 18:00",
                "18:00 - 19:00",
                "19:00 - 20:00",
                "20:00 - 21:00",
                "21:00 - 22:00",
              ];
              const blocked = court.blockedSlots || [];

              return (
                <div
                  key={court.id}
                  style={{
                    background: "rgba(10, 10, 10, 0.6)",
                    padding: "1rem",
                    borderRadius: "var(--radius-md)",
                    border: "1px solid var(--border-color)",
                  }}
                >
                  <h4
                    style={{
                      fontSize: "1rem",
                      color: "var(--accent-secondary)",
                      marginBottom: "0.8rem",
                    }}
                  >
                    {court.name} ({court.sport})
                  </h4>

                  <div
                    className="slot-grid"
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(4, 1fr)",
                      gap: "0.6rem",
                    }}
                  >
                    {slots.map((slot) => {
                      const isBlocked = blocked.includes(slot);
                      return (
                        <button
                          type="button"
                          key={slot}
                          onClick={() => blockCourtSlot(court.id, slot)}
                          className={`btn btn-sm ${isBlocked ? "btn-outline-danger" : "btn-secondary"}`}
                          style={{
                            fontSize: "0.78rem",
                            justifyContent: "space-between",
                          }}
                        >
                          <span>{slot}</span>
                          {isBlocked ? (
                            <Lock size={12} />
                          ) : (
                            <CheckCircle2
                              size={12}
                              style={{ color: "var(--accent-light)" }}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ADD FACILITY MODAL */}
      {isAddFacilityModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade">
            <button
              type="button"
              aria-label="Close"
              onClick={() => setIsAddFacilityModalOpen(false)}
              style={{
                position: "absolute",
                top: "1rem",
                right: "1rem",
                background: "none",
                border: "none",
                color: "#fff",
                cursor: "pointer",
              }}
            >
              <X size={20} />
            </button>
            <h3 style={{ fontSize: "1.4rem", marginBottom: "1.2rem" }}>
              Register New Sports Facility
            </h3>
            <form onSubmit={handleCreateFacility}>
              <div className="form-group">
                <label className="form-label">Facility Name</label>
                <input
                  className="form-input"
                  value={facName}
                  onChange={(e) => setFacName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Address & Location</label>
                <input
                  className="form-input"
                  value={facLocation}
                  onChange={(e) => setFacLocation(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Facility Description</label>
                <textarea
                  className="form-textarea"
                  rows={2}
                  value={facDesc}
                  onChange={(e) => setFacDesc(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Supported Sports</label>
                <div
                  style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}
                >
                  {[
                    "Cricket",
                    "Football",
                    "Pickleball",
                    "Badminton",
                    "Kabaddi",
                  ].map((s) => {
                    const isSelected = facSports.includes(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          setFacSports((prev) =>
                            prev.includes(s)
                              ? prev.length > 1
                                ? prev.filter((item) => item !== s)
                                : prev
                              : [...prev, s],
                          );
                        }}
                        className={`btn btn-sm ${isSelected ? "btn-primary" : "btn-secondary"}`}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Starting Price ($/hr)</label>
                <input
                  type="number"
                  className="form-input"
                  value={facPrice}
                  onChange={(e) => setFacPrice(e.target.value)}
                  required
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: "100%", marginTop: "1rem" }}
              >
                Submit Facility for Admin Approval
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ADD COURT MODAL */}
      {isAddCourtModalOpen && (
        <div className="modal-overlay">
          <div
            className="modal-content animate-fade"
            style={{ maxWidth: "440px" }}
          >
            <button
              type="button"
              aria-label="Close"
              onClick={() => setIsAddCourtModalOpen(false)}
              style={{
                position: "absolute",
                top: "1rem",
                right: "1rem",
                background: "none",
                border: "none",
                color: "#fff",
                cursor: "pointer",
              }}
            >
              <X size={20} />
            </button>
            <h3 style={{ fontSize: "1.4rem", marginBottom: "1.2rem" }}>
              Add Court to {activeVenue?.name}
            </h3>
            <form onSubmit={handleCreateCourt}>
              <div className="form-group">
                <label className="form-label">Court Name</label>
                <input
                  className="form-input"
                  placeholder="e.g. Pitch 2 (Synthetic Turf)"
                  value={courtNameInput}
                  onChange={(e) => setCourtNameInput(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Sport Type</label>
                <select
                  className="form-select"
                  value={courtSportInput}
                  onChange={(e) => setCourtSportInput(e.target.value)}
                >
                  <option value="Cricket">Cricket</option>
                  <option value="Football">Football</option>
                  <option value="Pickleball">Pickleball</option>
                  <option value="Badminton">Badminton</option>
                  <option value="Kabaddi">Kabaddi</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Price per Hour ($)</label>
                <input
                  type="number"
                  className="form-input"
                  value={courtPriceInput}
                  onChange={(e) => setCourtPriceInput(e.target.value)}
                  required
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: "100%", marginTop: "1rem" }}
              >
                Save Court
              </button>
            </form>
          </div>
        </div>
      )}

      {/* EDIT FACILITY MODAL */}
      {isEditFacilityModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade">
            <button
              type="button"
              aria-label="Close"
              onClick={() => setIsEditFacilityModalOpen(false)}
              style={{
                position: "absolute",
                top: "1rem",
                right: "1rem",
                background: "none",
                border: "none",
                color: "#fff",
                cursor: "pointer",
              }}
            >
              <X size={20} />
            </button>
            <h3 style={{ fontSize: "1.4rem", marginBottom: "1.2rem" }}>
              Edit Facility: {activeVenue?.name}
            </h3>
            <form onSubmit={handleUpdateFacility}>
              <div className="form-group">
                <label className="form-label">Facility Name</label>
                <input
                  className="form-input"
                  value={facName}
                  onChange={(e) => setFacName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Address & Location</label>
                <input
                  className="form-input"
                  value={facLocation}
                  onChange={(e) => setFacLocation(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Facility Description</label>
                <textarea
                  className="form-textarea"
                  rows={2}
                  value={facDesc}
                  onChange={(e) => setFacDesc(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Supported Sports</label>
                <div
                  style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}
                >
                  {[
                    "Cricket",
                    "Football",
                    "Pickleball",
                    "Badminton",
                    "Kabaddi",
                  ].map((s) => {
                    const isSelected = facSports.includes(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          setFacSports((prev) =>
                            prev.includes(s)
                              ? prev.length > 1
                                ? prev.filter((item) => item !== s)
                                : prev
                              : [...prev, s],
                          );
                        }}
                        className={`btn btn-sm ${isSelected ? "btn-primary" : "btn-secondary"}`}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Starting Price ($/hr)</label>
                <input
                  type="number"
                  className="form-input"
                  value={facPrice}
                  onChange={(e) => setFacPrice(e.target.value)}
                  required
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: "100%", marginTop: "1rem" }}
              >
                Save Facility Changes
              </button>
            </form>
          </div>
        </div>
      )}

      {/* EDIT COURT MODAL */}
      {editingCourt && (
        <div className="modal-overlay">
          <div
            className="modal-content animate-fade"
            style={{ maxWidth: "440px" }}
          >
            <button
              type="button"
              aria-label="Close"
              onClick={() => setEditingCourt(null)}
              style={{
                position: "absolute",
                top: "1rem",
                right: "1rem",
                background: "none",
                border: "none",
                color: "#fff",
                cursor: "pointer",
              }}
            >
              <X size={20} />
            </button>
            <h3 style={{ fontSize: "1.4rem", marginBottom: "1.2rem" }}>
              Edit Court: {editingCourt.name}
            </h3>
            <form onSubmit={handleUpdateCourt}>
              <div className="form-group">
                <label className="form-label">Court Name</label>
                <input
                  className="form-input"
                  value={courtNameInput}
                  onChange={(e) => setCourtNameInput(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Sport Type</label>
                <select
                  className="form-select"
                  value={courtSportInput}
                  onChange={(e) => setCourtSportInput(e.target.value)}
                >
                  <option value="Cricket">Cricket</option>
                  <option value="Football">Football</option>
                  <option value="Pickleball">Pickleball</option>
                  <option value="Badminton">Badminton</option>
                  <option value="Kabaddi">Kabaddi</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Price per Hour ($)</label>
                <input
                  type="number"
                  className="form-input"
                  value={courtPriceInput}
                  onChange={(e) => setCourtPriceInput(e.target.value)}
                  required
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: "100%", marginTop: "1rem" }}
              >
                Update Court
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
