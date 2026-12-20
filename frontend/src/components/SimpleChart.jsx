import React, { useState } from "react";

const BAR_COLORS = [
  "#c8f542",
  "#22d3ee",
  "#ff6b4a",
  "#a78bfa",
  "#fbbf24",
  "#f472b6",
];

// Bar & Line Chart Component
export const SimpleBarChart = ({
  data,
  xKey = "label",
  yKey = "count",
  color = "#c8f542",
  height = 200,
  title,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (!data || data.length === 0) return null;

  const maxVal = Math.max(...data.map((d) => Number(d[yKey]) || 1), 10);
  const chartHeight = height - 40;

  return (
    <div
      className="chart-card"
      style={{
        background:
          "linear-gradient(150deg, rgba(42, 26, 84, 0.94), rgba(20, 12, 46, 0.95))",
        padding: "1.2rem",
        borderRadius: "var(--radius-lg)",
        border: "1px solid var(--border-color)",
      }}
    >
      {title && (
        <h4
          style={{ fontSize: "0.95rem", marginBottom: "1rem", color: "#fff" }}
        >
          {title}
        </h4>
      )}

      <div
        style={{
          position: "relative",
          height: `${chartHeight}px`,
          display: "flex",
          alignItems: "flex-end",
          gap: "0.75rem",
          paddingTop: "20px",
        }}
      >
        {data.map((item, idx) => {
          const val = Number(item[yKey]) || 0;
          const pct = val > 0 ? Math.max(4, (val / maxVal) * 100) : 0;
          const isHovered = hoveredIdx === idx;

          return (
            <div
              key={idx}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                height: "100%",
                justifyContent: "flex-end",
                position: "relative",
                cursor: "pointer",
              }}
            >
              {/* Tooltip */}
              {isHovered && (
                <div
                  style={{
                    position: "absolute",
                    top: "-32px",
                    background: "#0b0618",
                    border: `1px solid ${color}`,
                    color: "#fff",
                    padding: "0.2rem 0.5rem",
                    borderRadius: "6px",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                    zIndex: 10,
                    boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
                  }}
                >
                  {item[xKey]}: {val.toLocaleString()}
                </div>
              )}

              {/* Bar */}
              <div
                className="chart-bar"
                style={{
                  "--bar-delay": `${idx * 70}ms`,
                  width: "100%",
                  height: `${pct}%`,
                  minHeight: val > 0 ? "6px" : 0,
                  background: `linear-gradient(180deg, ${BAR_COLORS[idx % BAR_COLORS.length]} 0%, ${color} 130%)`,
                  borderRadius: "8px 8px 3px 3px",
                  transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
                  boxShadow: isHovered
                    ? `0 0 22px ${BAR_COLORS[idx % BAR_COLORS.length]}`
                    : `0 6px 18px -8px ${BAR_COLORS[idx % BAR_COLORS.length]}`,
                  transform: isHovered ? "scaleX(1.12)" : undefined,
                }}
              />
            </div>
          );
        })}
      </div>

      {/* X Axis Labels */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "0.75rem",
          marginTop: "0.6rem",
          borderTop: "1px solid var(--border-color)",
          paddingTop: "0.4rem",
        }}
      >
        {data.map((item, idx) => (
          <div
            key={idx}
            style={{
              flex: 1,
              textAlign: "center",
              fontSize: "0.75rem",
              color: "var(--text-muted)",
            }}
          >
            {item[xKey]}
          </div>
        ))}
      </div>
    </div>
  );
};

// Sports Popularity Bar / Progress View
export const SportsPopularityChart = ({ data }) => {
  if (!data || data.length === 0) return null;

  return (
    <div
      className="chart-card"
      style={{
        background:
          "linear-gradient(150deg, rgba(42, 26, 84, 0.94), rgba(20, 12, 46, 0.95))",
        padding: "1.2rem",
        borderRadius: "var(--radius-lg)",
        border: "1px solid var(--border-color)",
      }}
    >
      <h4 style={{ fontSize: "0.95rem", marginBottom: "1rem", color: "#fff" }}>
        Most Active Sports Demand
      </h4>
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        {data.map((sport, idx) => (
          <div key={idx}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "0.85rem",
                marginBottom: "0.3rem",
              }}
            >
              <span style={{ fontWeight: 600, color: "#fff" }}>
                {sport.name}
              </span>
              <span style={{ fontWeight: 700, color: "var(--accent-light)" }}>
                {sport.percentage}%
              </span>
            </div>
            <div
              style={{
                width: "100%",
                height: "10px",
                background: "rgba(255,255,255,0.06)",
                borderRadius: "999px",
                overflow: "hidden",
              }}
            >
              <div
                className="progress-fill"
                style={{
                  width: `${Math.min(100, Math.max(0, sport.percentage))}%`,
                  height: "100%",
                  background: `linear-gradient(90deg, ${BAR_COLORS[idx % BAR_COLORS.length]}, ${BAR_COLORS[(idx + 2) % BAR_COLORS.length]})`,
                  borderRadius: "999px",
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Peak Booking Hours Heatmap Grid
export const PeakHoursHeatmap = ({ data }) => {
  if (!data || data.length === 0) return null;

  return (
    <div
      className="chart-card"
      style={{
        background:
          "linear-gradient(150deg, rgba(42, 26, 84, 0.94), rgba(20, 12, 46, 0.95))",
        padding: "1.2rem",
        borderRadius: "var(--radius-lg)",
        border: "1px solid var(--border-color)",
      }}
    >
      <h4
        style={{ fontSize: "0.95rem", marginBottom: "0.4rem", color: "#fff" }}
      >
        Peak Booking Hours Heatmap
      </h4>
      <p
        style={{
          fontSize: "0.78rem",
          color: "var(--text-muted)",
          marginBottom: "1rem",
        }}
      >
        Share of recorded bookings by time window
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, 1fr)",
          gap: "0.6rem",
        }}
      >
        {data.map((slot, idx) => {
          const occupancyNum = parseInt(slot.occupancy);
          const isHigh = occupancyNum > 75;
          const isMed = occupancyNum > 40 && occupancyNum <= 75;

          return (
            <div
              key={idx}
              style={{
                background: isHigh
                  ? "rgba(255, 107, 74, 0.26)"
                  : isMed
                    ? "rgba(245, 158, 11, 0.2)"
                    : "rgba(200, 245, 66, 0.16)",
                border: `1px solid ${isHigh ? "rgba(255, 107, 74, 0.55)" : isMed ? "rgba(251, 191, 36, 0.5)" : "rgba(200, 245, 66, 0.4)"}`,
                padding: "0.75rem 0.5rem",
                borderRadius: "var(--radius-md)",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontSize: "0.75rem",
                  color: "var(--text-muted)",
                  marginBottom: "0.2rem",
                }}
              >
                {slot.hour}
              </div>
              <div
                style={{
                  fontSize: "1.1rem",
                  fontWeight: 800,
                  color: isHigh ? "#ffb59d" : isMed ? "#fcd34d" : "#c8f542",
                }}
              >
                {slot.occupancy}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
