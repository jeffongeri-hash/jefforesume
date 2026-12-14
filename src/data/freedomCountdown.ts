export const FREEDOM_COUNTDOWN_END_DATE = "July 19, 2027";

export const FREEDOM_COUNTDOWN_MONTHS = [
  "March 2026", "April 2026", "May 2026", "June 2026", "July 2026",
  "August 2026", "September 2026", "October 2026", "November 2026", "December 2026",
  "January 2027", "February 2027", "March 2027", "April 2027", "May 2027",
  "June 2027", "July 2027",
] as const;

export const FREEDOM_COUNTDOWN_TOTAL_DAYS = FREEDOM_COUNTDOWN_MONTHS.length * 10;

export const isFreedomCountdownDayKey = (key: string) => {
  const match = /^(\d+)-(\d+)$/.exec(key);
  if (!match) return false;
  const monthIndex = Number(match[1]);
  const dayIndex = Number(match[2]);
  return monthIndex >= 0
    && monthIndex < FREEDOM_COUNTDOWN_MONTHS.length
    && dayIndex >= 0
    && dayIndex < 10;
};
