/** "11:02 PM". Call this in the browser only — it uses the local timezone. */
export const clockTime = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
};
