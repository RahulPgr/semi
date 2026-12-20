import React, { useState, useEffect } from "react";
import { SafeImage } from "../../components/SafeImage";
import { useApp } from "../../context/AppContext";
import { venueImages } from "../../utils/imageUtils";
import { CountUp } from "../../components/CountUp";
import { sportColor, handleSpotlight } from "../../utils/sportTheme";
import {
  Search,
  Star,
  MapPin,
  Zap,
  Users,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Flame,
  Sparkles,
  Trophy,
  CalendarCheck,
} from "lucide-react";

/**
 * UserHome Component
 * Landing view featuring Cricket, Football, Pickleball, Badminton, and Kabaddi venues.
 */
export const UserHome = ({ onSelectVenue, onNavigateTab }) => {
  const { venues, courts = [], openMatches = [] } = useApp();

  // Search & Sport Category state
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSport, setSelectedSport] = useState("All");

  // Hero Carousel Slide Index state
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);

  const heroSlides = [
    {
      badge: "FEATURED CRICKET ARENA",
      title: "Indoor Box Cricket & Net Bays",
      subtitle:
        "Enclosed synthetic grass pitches with automated bowling machines & pro LED floodlights.",
      btnText: "Book Cricket Pitch",
      sport: "Cricket",
      iconEmoji: "🏏",
      glowColor: "#fbbf24",
      gradient:
        "linear-gradient(135deg, rgba(20, 9, 46, 0.97) 0%, rgba(59, 28, 110, 0.55) 52%, rgba(255, 107, 74, 0.16) 100%)",
      highlights: [
        "Automated bowling machine",
        "Synthetic turf pitch",
        "Professional floodlights",
      ],
      startingPrice: "$40",
      rating: "4.8 (112 reviews)",
      venueName: "Thunder Box Cricket Complex",
      image: venueImages.Cricket,
    },
    {
      badge: "POPULAR FOOTBALL TURF",
      title: "Premium 3G Astro Football Pitch",
      subtitle:
        "High-impact 5-a-side and 7-a-side turfs designed for fast-paced competitive matches.",
      btnText: "Reserve Football Turf",
      sport: "Football",
      iconEmoji: "⚽",
      glowColor: "#c8f542",
      gradient:
        "linear-gradient(135deg, rgba(20, 9, 46, 0.97) 0%, rgba(59, 28, 110, 0.55) 52%, rgba(255, 107, 74, 0.16) 100%)",
      highlights: [
        "5-a-side and 7-a-side",
        "Shock-absorbing turf",
        "Locker rooms and showers",
      ],
      startingPrice: "$50",
      rating: "4.9 (135 reviews)",
      venueName: "Velocity Football Turf",
      image: venueImages.Football,
    },
    {
      badge: "TRENDING PICKLEBALL HUB",
      title: "Smash Pickleball & Badminton Courts",
      subtitle:
        "Non-slip cushioned pickleball courts & wooden floating badminton floors with climate control.",
      btnText: "Explore Courts",
      sport: "Pickleball",
      iconEmoji: "🏓",
      glowColor: "#ff6b4a",
      gradient:
        "linear-gradient(135deg, rgba(20, 9, 46, 0.97) 0%, rgba(59, 28, 110, 0.55) 52%, rgba(255, 107, 74, 0.16) 100%)",
      highlights: [
        "Cushioned pro surface",
        "Climate-controlled arena",
        "Paddle and shuttle rentals",
      ],
      startingPrice: "$32",
      rating: "4.7 (68 reviews)",
      venueName: "Smash Pickleball Arena",
      image: venueImages.Pickleball,
    },
    {
      badge: "PRO MAT ARENA",
      title: "Pro Kabaddi Synthetic Mat Arena",
      subtitle:
        "Official Kabaddi rubber mats with Baulk lines, Bonus lines, spectator stands & digital scoreboards.",
      btnText: "Book Kabaddi Mat",
      sport: "Kabaddi",
      iconEmoji: "🤼",
      glowColor: "#a78bfa",
      gradient:
        "linear-gradient(135deg, rgba(20, 9, 46, 0.97) 0%, rgba(59, 28, 110, 0.55) 52%, rgba(255, 107, 74, 0.16) 100%)",
      highlights: [
        "Official regulation mat",
        "Digital scoreboard",
        "Medical support desk",
      ],
      startingPrice: "$35",
      rating: "4.9 (88 reviews)",
      venueName: "Pro Kabaddi Mat Arena",
      image: venueImages.Kabaddi,
    },
  ];

  // Auto-play sliding banner interval (every 5 seconds)
  useEffect(() => {
    if (isHeroPaused) return undefined;
    const timer = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [heroSlides.length, isHeroPaused]);

  const handleNextSlide = () => {
    setCurrentSlideIndex((prev) => (prev + 1) % heroSlides.length);
  };

  const handlePrevSlide = () => {
    setCurrentSlideIndex(
      (prev) => (prev - 1 + heroSlides.length) % heroSlides.length,
    );
  };

  // Filter approved venues only
  const approvedVenues = venues.filter((v) => v && v.status === "Approved");

  const filteredVenues = approvedVenues.filter((venue) => {
    if (!venue) return false;
    const searchLower = (searchTerm || "").toLowerCase();
    const matchesSearch =
      (venue.name?.toLowerCase() || "").includes(searchLower) ||
      (venue.shortLocation?.toLowerCase() || "").includes(searchLower) ||
      (venue.address?.toLowerCase() || "").includes(searchLower);

    const matchesSport =
      selectedSport === "All" ||
      (Array.isArray(venue.sports) &&
        venue.sports.some(
          (s) =>
            String(s || "")
              .toLowerCase()
              .trim() === selectedSport.toLowerCase().trim() ||
            String(s || "")
              .toLowerCase()
              .includes(selectedSport.toLowerCase()) ||
            selectedSport.toLowerCase().includes(String(s || "").toLowerCase()),
        ));
    return matchesSearch && matchesSport;
  });

  const sportsCategories = [
    "All",
    "Cricket",
    "Football",
    "Pickleball",
    "Badminton",
    "Kabaddi",
  ];
  const activeSlide = heroSlides[currentSlideIndex] || heroSlides[0];
  const activeSlideVenue = activeSlide
    ? venues.find(
        (v) => v?.name?.toLowerCase() === activeSlide.venueName?.toLowerCase(),
      )
    : null;
  const activeSlideCourtsCount = activeSlideVenue
    ? (courts || []).filter(
        (c) =>
          c && c.venueId === activeSlideVenue.id && c.status === "Available",
      ).length
    : 2;

  return (
    <div className="animate-fade">
      {/* --- HERO BANNER CAROUSEL --- */}
      <section
        style={{
          position: "relative",
          padding: "2.5rem 0 2rem 0",
          marginBottom: "1rem",
        }}
      >
        <div className="container">
          <div
            className="hero-shell spotlight"
            onMouseMove={handleSpotlight}
            onMouseEnter={() => setIsHeroPaused(true)}
            onMouseLeave={() => setIsHeroPaused(false)}
            onFocus={() => setIsHeroPaused(true)}
            onBlur={() => setIsHeroPaused(false)}
            style={{
              position: "relative",
              background: activeSlide.gradient,
              border: `1px solid ${activeSlide.glowColor}50`,
              borderRadius: "var(--radius-xl)",
              padding: "3rem 2.5rem",
              overflow: "hidden",
              boxShadow: `0 20px 50px -10px ${activeSlide.glowColor}25, var(--shadow-card)`,
              transition: "all 0.6s cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          >
            {/* Glowing Ambient Light Orbs */}
            <div
              className="hero-aurora"
              style={{
                position: "absolute",
                top: "-20%",
                right: "-10%",
                width: "400px",
                height: "400px",
                borderRadius: "50%",
                background: `radial-gradient(circle, ${activeSlide.glowColor}35 0%, transparent 70%)`,
                filter: "blur(50px)",
                pointerEvents: "none",
                transition: "all 0.6s ease",
              }}
            />

            <div
              className="hero-aurora"
              style={{
                animationDelay: "-5s",
                position: "absolute",
                bottom: "-20%",
                left: "-10%",
                width: "350px",
                height: "350px",
                borderRadius: "50%",
                background: `radial-gradient(circle, ${activeSlide.glowColor}20 0%, transparent 70%)`,
                filter: "blur(50px)",
                pointerEvents: "none",
                transition: "all 0.6s ease",
              }}
            />

            {/* Top Interactive Sport Tabs Bar */}
            <div
              style={{
                display: "flex",
                gap: "0.5rem",
                marginBottom: "2rem",
                position: "relative",
                zIndex: 10,
                flexWrap: "wrap",
              }}
            >
              {heroSlides.map((slide, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setCurrentSlideIndex(idx)}
                  style={{
                    background:
                      currentSlideIndex === idx
                        ? "rgba(255,255,255,0.18)"
                        : "rgba(255,255,255,0.05)",
                    border:
                      currentSlideIndex === idx
                        ? `1px solid ${slide.glowColor}`
                        : "1px solid rgba(255,255,255,0.1)",
                    color:
                      currentSlideIndex === idx
                        ? "#ffffff"
                        : "var(--text-muted)",
                    padding: "0.4rem 0.9rem",
                    borderRadius: "20px",
                    fontSize: "0.82rem",
                    fontWeight: currentSlideIndex === idx ? 700 : 500,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    transition: "all 0.3s ease",
                    boxShadow:
                      currentSlideIndex === idx
                        ? `0 0 15px ${slide.glowColor}40`
                        : "none",
                  }}
                >
                  <span>{slide.iconEmoji}</span>
                  <span>{slide.sport}</span>
                </button>
              ))}
            </div>

            {/* Slider Navigation Arrows */}
            <button
              type="button"
              className="hero-arrow"
              aria-label="Previous featured venue"
              onClick={handlePrevSlide}
              style={{
                position: "absolute",
                left: "1.2rem",
                top: "55%",
                transform: "translateY(-50%)",
                background: "rgba(13, 8, 32, 0.85)",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                color: "#fff",
                width: "44px",
                height: "44px",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                zIndex: 20,
                backdropFilter: "blur(8px)",
                transition: "all 0.2s ease",
                boxShadow: "0 4px 15px rgba(0,0,0,0.5)",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.transform =
                  "translateY(-50%) scale(1.1)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.transform = "translateY(-50%) scale(1)")
              }
            >
              <ChevronLeft size={22} />
            </button>

            <button
              type="button"
              className="hero-arrow"
              aria-label="Next featured venue"
              onClick={handleNextSlide}
              style={{
                position: "absolute",
                right: "1.2rem",
                top: "55%",
                transform: "translateY(-50%)",
                background: "rgba(13, 8, 32, 0.85)",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                color: "#fff",
                width: "44px",
                height: "44px",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                zIndex: 20,
                backdropFilter: "blur(8px)",
                transition: "all 0.2s ease",
                boxShadow: "0 4px 15px rgba(0,0,0,0.5)",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.transform =
                  "translateY(-50%) scale(1.1)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.transform = "translateY(-50%) scale(1)")
              }
            >
              <ChevronRight size={22} />
            </button>

            {/* Split Content Layout */}
            <div
              key={currentSlideIndex}
              className="hero-grid hero-slide-content"
              style={{
                display: "grid",
                gridTemplateColumns: "1.15fr 0.85fr",
                gap: "2.5rem",
                alignItems: "center",
                position: "relative",
                zIndex: 10,
                padding: "0 2rem",
              }}
            >
              {/* Left Column Text & CTAs */}
              <div>
                <div
                  className="badge"
                  style={{
                    background: `${activeSlide.glowColor}25`,
                    color: activeSlide.glowColor,
                    border: `1px solid ${activeSlide.glowColor}60`,
                    marginBottom: "1rem",
                    padding: "0.45rem 1.1rem",
                    fontSize: "0.78rem",
                    letterSpacing: "0.08em",
                  }}
                >
                  <Zap size={14} style={{ color: activeSlide.glowColor }} />{" "}
                  {activeSlide.badge}
                </div>

                <h1
                  className="hero-title gradient-text"
                  style={{
                    fontSize: "3rem",
                    lineHeight: 1.12,
                    fontWeight: 800,
                    marginBottom: "1rem",
                  }}
                >
                  {activeSlide.title}
                </h1>

                <p
                  style={{
                    fontSize: "1.05rem",
                    color: "var(--text-muted)",
                    marginBottom: "1.5rem",
                    lineHeight: 1.6,
                  }}
                >
                  {activeSlide.subtitle}
                </p>

                {/* Highlight Feature Chips */}
                <div
                  style={{
                    display: "flex",
                    gap: "0.6rem",
                    flexWrap: "wrap",
                    marginBottom: "2rem",
                  }}
                >
                  {activeSlide.highlights.map((h, i) => (
                    <span
                      key={i}
                      style={{
                        background: "rgba(255, 255, 255, 0.07)",
                        border: "1px solid rgba(255, 255, 255, 0.14)",
                        padding: "0.35rem 0.85rem",
                        borderRadius: "16px",
                        fontSize: "0.78rem",
                        color: "#ffffff",
                        fontWeight: 600,
                      }}
                    >
                      {h}
                    </span>
                  ))}
                </div>

                {/* Action Buttons */}
                <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={() => {
                      if (activeSlide.sport !== "All")
                        setSelectedSport(activeSlide.sport);
                      const section = document.getElementById("venues-section");
                      if (section)
                        section.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="btn btn-primary"
                    style={{
                      padding: "0.9rem 2.2rem",
                      fontSize: "1rem",
                      color: "#14092e",
                      background: `linear-gradient(120deg, ${activeSlide.glowColor} 0%, #ffffff 160%)`,
                      boxShadow: `0 8px 25px ${activeSlide.glowColor}50`,
                    }}
                  >
                    {activeSlide.btnText} <ArrowRight size={18} />
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigateTab("matchmaking")}
                    className="btn btn-secondary"
                    style={{ padding: "0.9rem 1.6rem", fontSize: "0.95rem" }}
                  >
                    <Users size={16} /> Browse Open Games
                  </button>
                </div>
              </div>

              {/* Right Column Interactive Showcase Card */}
              <div>
                <div
                  className="hero-showcase floaty"
                  style={{
                    background: "rgba(11, 6, 24, 0.82)",
                    backdropFilter: "blur(16px)",
                    border: `1px solid ${activeSlide.glowColor}40`,
                    borderRadius: "var(--radius-lg)",
                    padding: "1.2rem",
                    boxShadow: `0 15px 35px rgba(0, 0, 0, 0.6), 0 0 20px ${activeSlide.glowColor}20`,
                    transition: "all 0.4s ease",
                  }}
                >
                  <div
                    key={activeSlide.sport}
                    className="hero-kenburns"
                    style={{
                      position: "relative",
                      height: "190px",
                      borderRadius: "var(--radius-md)",
                      overflow: "hidden",
                      marginBottom: "1rem",
                    }}
                  >
                    <SafeImage
                      src={activeSlide.image}
                      alt={activeSlide.title}
                      fallbackSport={activeSlide.sport}
                      loading="eager"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        top: "0.7rem",
                        left: "0.7rem",
                        background: "rgba(200, 245, 66, 0.95)",
                        color: "#000",
                        fontWeight: 800,
                        fontSize: "0.7rem",
                        padding: "0.25rem 0.6rem",
                        borderRadius: "12px",
                        backdropFilter: "blur(4px)",
                      }}
                    >
                      {activeSlideCourtsCount}{" "}
                      {activeSlideCourtsCount === 1 ? "Court" : "Courts"} Open
                      Today
                    </div>

                    <div
                      style={{
                        position: "absolute",
                        bottom: "0.7rem",
                        right: "0.7rem",
                        background: "rgba(27, 15, 56, 0.9)",
                        color: "#f59e0b",
                        fontWeight: 700,
                        fontSize: "0.75rem",
                        padding: "0.3rem 0.6rem",
                        borderRadius: "12px",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.3rem",
                        border: "1px solid rgba(255,255,255,0.15)",
                      }}
                    >
                      <Star size={13} fill="#f59e0b" /> {activeSlide.rating}
                    </div>
                  </div>

                  <h3 style={{ fontSize: "1.2rem", marginBottom: "0.3rem" }}>
                    {activeSlide.venueName}
                  </h3>
                  <p
                    style={{
                      fontSize: "0.82rem",
                      color: "var(--text-muted)",
                      marginBottom: "1rem",
                    }}
                  >
                    Approved venue with online booking and split-pay tracking.
                  </p>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      borderTop: "1px solid var(--border-color)",
                      paddingTop: "0.8rem",
                    }}
                  >
                    <div>
                      <span
                        style={{
                          fontSize: "0.72rem",
                          color: "var(--text-muted)",
                        }}
                      >
                        Starting rate
                      </span>
                      <div
                        style={{
                          fontSize: "1.3rem",
                          fontWeight: 800,
                          color: activeSlide.glowColor,
                        }}
                      >
                        {activeSlide.startingPrice}{" "}
                        <span
                          style={{
                            fontSize: "0.72rem",
                            fontWeight: 400,
                            color: "var(--text-muted)",
                          }}
                        >
                          / hr
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSport(activeSlide.sport);
                        const section =
                          document.getElementById("venues-section");
                        if (section)
                          section.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="btn btn-sm btn-accent"
                    >
                      Book Court Now <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Carousel Pagination Dots */}
            <div
              style={{
                display: "flex",
                gap: "0.5rem",
                justifyContent: "center",
                marginTop: "2.5rem",
                position: "relative",
                zIndex: 10,
              }}
            >
              {heroSlides.map((slide, idx) => (
                <button
                  key={slide.sport}
                  type="button"
                  aria-label={`Show ${slide.sport} featured venue`}
                  aria-pressed={currentSlideIndex === idx}
                  onClick={() => setCurrentSlideIndex(idx)}
                  style={{
                    width: currentSlideIndex === idx ? "34px" : "12px",
                    height: "12px",
                    padding: 0,
                    border: 0,
                    borderRadius: "999px",
                    background:
                      currentSlideIndex === idx
                        ? activeSlide.glowColor
                        : "rgba(255,255,255,0.28)",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                  }}
                />
              ))}
            </div>
            <div
              className={`hero-progress-track ${isHeroPaused ? "hero-progress-paused" : ""}`}
              style={{
                maxWidth: "340px",
                margin: "1rem auto 0",
                position: "relative",
                zIndex: 10,
              }}
              aria-hidden="true"
            >
              <div
                key={currentSlideIndex}
                className="hero-progress-fill"
                style={{
                  background: `linear-gradient(90deg, ${activeSlide.glowColor}, var(--coral), var(--violet))`,
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* --- SPORTS MARQUEE --- */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <React.Fragment key={copy}>
              {[
                ["Cricket", "Box arenas & net bays"],
                ["Football", "5-a-side & 7-a-side turfs"],
                ["Pickleball", "Cushioned pro courts"],
                ["Badminton", "Wooden floating floors"],
                ["Kabaddi", "Official mat arenas"],
                ["Solo Games", "Join open matches"],
                ["Split-Pay", "Pay only your share"],
              ].map(([name, tag]) => (
                <span
                  key={`${copy}-${name}`}
                  className="marquee-item"
                  style={{ "--chip-color": sportColor(name) }}
                >
                  <span className="chip-dot" />
                  {name}
                  <span
                    style={{
                      color: "var(--text-subtle)",
                      textTransform: "none",
                      letterSpacing: 0,
                      fontWeight: 600,
                    }}
                  >
                    {tag}
                  </span>
                </span>
              ))}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* --- LIVE STATS (real data) --- */}
      <div className="container" style={{ marginTop: "2.5rem" }}>
        <div className="grid-4">
          {[
            {
              label: "Approved venues",
              value: approvedVenues.length,
              color: "#c8f542",
              icon: <Trophy size={18} />,
            },
            {
              label: "Courts open today",
              value: courts.filter((c) => c && c.status === "Available").length,
              color: "#22d3ee",
              icon: <CalendarCheck size={18} />,
            },
            {
              label: "Sports to play",
              value: new Set(
                approvedVenues.flatMap((v) =>
                  Array.isArray(v.sports) ? v.sports : [],
                ),
              ).size,
              color: "#ff6b4a",
              icon: <Flame size={18} />,
            },
            {
              label: "Open solo games",
              value: openMatches.length,
              color: "#a78bfa",
              icon: <Users size={18} />,
            },
          ].map((stat, idx) => (
            <div
              key={stat.label}
              className="stat-card reveal"
              style={{
                "--stat-color": stat.color,
                "--reveal-delay": `${idx * 90}ms`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.45rem",
                  color: stat.color,
                  fontSize: "0.8rem",
                  fontWeight: 800,
                  letterSpacing: "0.07em",
                  textTransform: "uppercase",
                  marginBottom: "0.4rem",
                }}
              >
                {stat.icon} {stat.label}
              </div>
              <div className="stat-value">
                <CountUp value={stat.value} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* --- INTEGRATED SEARCH & CATEGORIES --- */}
      <div
        className="container reveal"
        style={{ marginTop: "2.5rem", marginBottom: "2.5rem" }}
      >
        <div
          className="search-shell"
          style={{
            background: "rgba(27, 15, 56, 0.94)",
            border: "1px solid var(--border-glow)",
            borderRadius: "var(--radius-xl)",
            padding: "0.75rem 1.2rem",
            display: "flex",
            alignItems: "center",
            gap: "0.8rem",
            boxShadow: "var(--shadow-glow)",
          }}
        >
          <Search size={22} style={{ color: "var(--lime)" }} />
          <input
            type="search"
            aria-label="Search venues"
            placeholder="Search venues, sports, or locations"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: "100%",
              background: "none",
              border: "none",
              color: "#ffffff",
              fontSize: "1.05rem",
              outline: "none",
            }}
          />
        </div>
      </div>

      {/* --- FEATURED SOLO MATCHMAKING BANNER --- */}
      <div className="container reveal" style={{ marginBottom: "3.5rem" }}>
        <div
          className="spotlight"
          onMouseMove={handleSpotlight}
          style={{
            position: "relative",
            overflow: "hidden",
            background:
              "linear-gradient(120deg, rgba(255, 107, 74, 0.22) 0%, rgba(244, 114, 182, 0.16) 48%, rgba(139, 92, 246, 0.24) 100%)",
            border: "1px solid rgba(255, 107, 74, 0.45)",
            borderRadius: "var(--radius-xl)",
            padding: "2rem 2.4rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "1.5rem",
          }}
        >
          <div style={{ maxWidth: "640px" }}>
            <div
              className="badge badge-warning"
              style={{ marginBottom: "0.6rem" }}
            >
              <Sparkles size={13} /> Solo Player Matchmaking
            </div>
            <h3 style={{ fontSize: "1.6rem", marginBottom: "0.4rem" }}>
              Looking for players to complete your match?
            </h3>
            <p style={{ fontSize: "0.92rem", color: "var(--text-muted)" }}>
              Join open games for Cricket, Football, Pickleball, Badminton, or
              Kabaddi. RSVP, reserve your slot, and pay only your fractional
              court share!
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab("matchmaking")}
            className="btn btn-accent"
            style={{ padding: "0.85rem 1.6rem" }}
          >
            Browse Solo Games <ArrowRight size={18} />
          </button>
        </div>
      </div>

      {/* --- VENUES DISCOVERY SECTION --- */}
      <section
        id="venues-section"
        className="container"
        style={{ paddingBottom: "3rem" }}
      >
        {/* Category Chips */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "1rem",
            marginBottom: "2rem",
          }}
        >
          <div>
            <h2 style={{ fontSize: "2rem" }}>
              Sports Facilities & <span className="gradient-text">Arenas</span>
            </h2>
            <span style={{ fontSize: "0.88rem", color: "var(--text-muted)" }}>
              Showing {filteredVenues.length} available approved locations
            </span>
          </div>

          {/* Sport Category Filter Chips */}
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {sportsCategories.map((category) => (
              <button
                type="button"
                key={category}
                aria-pressed={selectedSport === category}
                onClick={() => setSelectedSport(category)}
                className={`sport-chip ${selectedSport === category ? "sport-chip-active" : ""}`}
                style={{ "--chip-color": sportColor(category) }}
              >
                <span className="chip-dot" />
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Venues Grid */}
        {filteredVenues.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "4rem 1rem",
              background: "rgba(255,255,255,0.02)",
              borderRadius: "var(--radius-lg)",
            }}
          >
            <h3 style={{ fontSize: "1.2rem", color: "var(--text-muted)" }}>
              No venues match your selected sport or search query.
            </h3>
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setSelectedSport("All");
              }}
              className="btn btn-secondary"
              style={{ marginTop: "1rem" }}
            >
              Reset Search & Filters
            </button>
          </div>
        ) : (
          <div className="grid-3">
            {filteredVenues.map((venue, venueIdx) => (
              <div
                key={venue.id}
                className="glass-panel venue-card spotlight reveal"
                onMouseMove={handleSpotlight}
                style={{
                  "--card-accent": sportColor(venue.sports?.[0]),
                  "--reveal-delay": `${(venueIdx % 3) * 110}ms`,
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <div
                    style={{
                      position: "relative",
                      height: "210px",
                      background: "#1b0f38",
                    }}
                  >
                    <SafeImage
                      src={venue.image}
                      alt={venue.name}
                      fallbackSport={venue.sports?.[0]}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />

                    {/* Rating Badge */}
                    <div
                      style={{
                        position: "absolute",
                        top: "0.8rem",
                        right: "0.8rem",
                        background: "rgba(11, 15, 25, 0.88)",
                        backdropFilter: "blur(8px)",
                        padding: "0.35rem 0.7rem",
                        borderRadius: "20px",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.3rem",
                        fontSize: "0.8rem",
                        fontWeight: 700,
                        color: "#f59e0b",
                        border: "1px solid var(--border-color)",
                      }}
                    >
                      <Star size={14} fill="#f59e0b" /> {venue.rating} (
                      {venue.reviewsCount})
                    </div>

                    {/* Sports Tags */}
                    <div
                      style={{
                        position: "absolute",
                        bottom: "0.8rem",
                        left: "0.8rem",
                        display: "flex",
                        gap: "0.4rem",
                        flexWrap: "wrap",
                      }}
                    >
                      {venue.sports.map((sport) => (
                        <span
                          key={sport}
                          className="badge"
                          style={{
                            fontSize: "0.65rem",
                            color: "#14092e",
                            background: sportColor(sport),
                            borderColor: "transparent",
                          }}
                        >
                          {sport}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Details Content */}
                  <div style={{ padding: "1.4rem" }}>
                    <h3 style={{ fontSize: "1.3rem", marginBottom: "0.4rem" }}>
                      {venue.name}
                    </h3>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.4rem",
                        fontSize: "0.85rem",
                        color: "var(--text-muted)",
                        marginBottom: "0.8rem",
                      }}
                    >
                      <MapPin
                        size={14}
                        style={{ color: sportColor(venue.sports?.[0]) }}
                      />{" "}
                      {venue.shortLocation}
                    </div>

                    <p
                      style={{
                        fontSize: "0.88rem",
                        color: "var(--text-muted)",
                        lineHeight: 1.5,
                        marginBottom: "1.2rem",
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {venue.description}
                    </p>
                  </div>
                </div>

                {/* Card Footer */}
                <div
                  style={{
                    borderTop: "1px solid var(--border-color)",
                    padding: "1.2rem 1.4rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    background: "rgba(18, 11, 40, 0.4)",
                  }}
                >
                  <div>
                    <span
                      style={{
                        fontSize: "0.75rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      Starting rate
                    </span>
                    <div
                      style={{
                        fontSize: "1.35rem",
                        fontWeight: 800,
                        color: activeSlide.glowColor,
                      }}
                    >
                      ${venue.startingPrice}{" "}
                      <span
                        style={{
                          fontSize: "0.75rem",
                          fontWeight: 400,
                          color: "var(--text-muted)",
                        }}
                      >
                        / hour
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectVenue(venue.id)}
                    className="btn btn-primary btn-sm"
                  >
                    Select Court <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
