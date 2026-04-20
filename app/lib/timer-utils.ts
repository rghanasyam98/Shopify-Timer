export type SerializedTimer = {
  id: string;
  shop: string;
  name: string;
  description: string;
  startAt: string;
  endAt: string;
  color: string;
  size: "small" | "medium" | "large";
  position: "top" | "middle" | "bottom";
  urgencyType: "color_pulse" | "banner" | "none";
  urgencyThresholdMinutes: number;
};

export type TimerStatus = "upcoming" | "active" | "expired";

export function timerStatus(
  t: { startAt: Date | string; endAt: Date | string },
  now: Date = new Date(),
): TimerStatus {
  const start = t.startAt instanceof Date ? t.startAt : new Date(t.startAt);
  const end = t.endAt instanceof Date ? t.endAt : new Date(t.endAt);
  if (now < start) return "upcoming";
  if (now > end) return "expired";
  return "active";
}
