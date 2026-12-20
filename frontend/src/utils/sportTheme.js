// Colour identity for every sport — used by chips, cards, badges and charts.
export const SPORT_COLORS = {
  All: "#f4f1ea",
  Cricket: "#e8a33d",
  Football: "#9bc53d",
  Pickleball: "#ff4d24",
  Badminton: "#3aa6a0",
  Kabaddi: "#7c6aae",
  Tennis: "#9bc53d",
};

export const sportColor = (sport) => SPORT_COLORS[sport] || SPORT_COLORS.All;

// Sets --mx/--my for the cursor-spotlight card effect (desktop hover only).
export const handleSpotlight = (event) => {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
  el.style.setProperty("--my", `${event.clientY - rect.top}px`);
};
