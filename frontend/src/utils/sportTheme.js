// Colour identity for every sport — used by chips, cards, badges and charts.
export const SPORT_COLORS = {
  All: "#f472b6",
  Cricket: "#fbbf24",
  Football: "#c8f542",
  Pickleball: "#ff6b4a",
  Badminton: "#22d3ee",
  Kabaddi: "#a78bfa",
  Tennis: "#a3e635",
};

export const sportColor = (sport) => SPORT_COLORS[sport] || SPORT_COLORS.All;

// Sets --mx/--my for the cursor-spotlight card effect (desktop hover only).
export const handleSpotlight = (event) => {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
  el.style.setProperty("--my", `${event.clientY - rect.top}px`);
};
