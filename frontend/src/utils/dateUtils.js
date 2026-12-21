// Local-calendar date helpers. `toISOString()` is UTC, so in timezones
// ahead of UTC (e.g. Asia/Kolkata early morning) it still reports
// yesterday — which made booking/match forms default to a past date.
export const localDateString = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const todayLocal = () => localDateString(new Date());

export const addDaysLocal = (days, from = new Date()) => {
  const date = new Date(from);
  date.setDate(date.getDate() + days);
  return localDateString(date);
};

export const isPastLocalDate = (value) =>
  typeof value === "string" && value < todayLocal();
