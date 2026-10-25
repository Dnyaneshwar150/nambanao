// GET /stats/visitors — the Visitor Counts shown in the site header. Each counts a Visitor once,
// however many Page Views they have; "today" is the Indian calendar day and a Live Visitor had a
// Page View in the last 5 minutes.
export type VisitorCountsResponse = {
  allVisitors: number;
  visitorsToday: number;
  liveVisitors: number;
};
