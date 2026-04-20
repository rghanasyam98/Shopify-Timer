import { useEffect, useMemo, useState } from "preact/hooks";

type Timer = {
  id: string;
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

type Props = { proxyUrl: string };

const SIZE_PX: Record<Timer["size"], { number: number; label: number; gap: number }> = {
  small: { number: 22, label: 10, gap: 8 },
  medium: { number: 34, label: 12, gap: 12 },
  large: { number: 52, label: 14, gap: 16 },
};

function diffParts(endMs: number, nowMs: number) {
  let s = Math.max(0, Math.floor((endMs - nowMs) / 1000));
  const days = Math.floor(s / 86400); s -= days * 86400;
  const hours = Math.floor(s / 3600); s -= hours * 3600;
  const minutes = Math.floor(s / 60); s -= minutes * 60;
  return { days, hours, minutes, seconds: s, totalSec: Math.max(0, Math.floor((endMs - nowMs) / 1000)) };
}

export function Countdown({ proxyUrl }: Props) {
  const [timer, setTimer] = useState<Timer | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let cancelled = false;
    fetch(proxyUrl, { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        setTimer(data.timer || null);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
    return () => { cancelled = true; };
  }, [proxyUrl]);

  useEffect(() => {
    if (!timer) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [timer]);

  if (!loaded || !timer) return null;

  const endMs = new Date(timer.endAt).getTime();
  const startMs = new Date(timer.startAt).getTime();
  if (now < startMs || now >= endMs) return null;

  const parts = diffParts(endMs, now);
  const isUrgent = parts.totalSec <= timer.urgencyThresholdMinutes * 60;
  const sz = SIZE_PX[timer.size];

  const containerStyle: Record<string, string | number> = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "8px",
    padding: "16px",
    margin: timer.position === "top" ? "0 0 16px" : timer.position === "bottom" ? "16px 0 0" : "16px 0",
    color: timer.color,
  };

  const numberStyle: Record<string, string | number> = {
    fontSize: `${sz.number}px`,
    fontWeight: 700,
    fontVariantNumeric: "tabular-nums",
    lineHeight: 1,
    color: timer.color,
  };

  const labelStyle: Record<string, string | number> = {
    fontSize: `${sz.label}px`,
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    opacity: 0.7,
    color: timer.color,
  };

  const cells = useMemo(
    () => [
      { value: parts.days, label: parts.days === 1 ? "Day" : "Days" },
      { value: parts.hours, label: "Hours" },
      { value: parts.minutes, label: "Minutes" },
      { value: parts.seconds, label: "Seconds" },
    ],
    [parts.days, parts.hours, parts.minutes, parts.seconds],
  );

  return (
    <div className={`shpy-countdown shpy-pos-${timer.position}`} style={containerStyle}>
      {isUrgent && timer.urgencyType === "banner" && (
        <div
          className="shpy-urgency-banner"
          style={{
            background: timer.color,
            color: "#fff",
            padding: "8px 16px",
            borderRadius: "6px",
            fontWeight: 600,
            fontSize: "14px",
            marginBottom: "8px",
          }}
        >
          ⚡ Hurry! Offer ending soon
        </div>
      )}

      {timer.description && (
        <div style={{ fontSize: "14px", opacity: 0.85, color: timer.color }}>
          {timer.description}
        </div>
      )}

      <div
        className={
          isUrgent && timer.urgencyType === "color_pulse"
            ? "shpy-cells shpy-pulse"
            : "shpy-cells"
        }
        style={{ display: "flex", gap: `${sz.gap}px` }}
      >
        {cells.map((c) => (
          <div
            key={c.label}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              minWidth: `${sz.number * 1.6}px`,
            }}
          >
            <span style={numberStyle}>{String(c.value).padStart(2, "0")}</span>
            <span style={labelStyle}>{c.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
