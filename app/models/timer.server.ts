import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import "../db.server";
import type { SerializedTimer } from "../lib/timer-utils";

const TimerSchema = new Schema(
  {
    shop: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    startAt: { type: Date, required: true },
    endAt: { type: Date, required: true },
    color: { type: String, default: "#202223" },
    size: {
      type: String,
      enum: ["small", "medium", "large"],
      default: "medium",
    },
    position: {
      type: String,
      enum: ["top", "middle", "bottom"],
      default: "top",
    },
    urgencyType: {
      type: String,
      enum: ["color_pulse", "banner", "none"],
      default: "color_pulse",
    },
    urgencyThresholdMinutes: { type: Number, default: 5, min: 0 },
  },
  { timestamps: true },
);

TimerSchema.index({ shop: 1, endAt: 1 });

export type TimerDoc = InferSchemaType<typeof TimerSchema> & { _id: mongoose.Types.ObjectId };

export const Timer: Model<TimerDoc> =
  mongoose.models.Timer || mongoose.model<TimerDoc>("Timer", TimerSchema);

export function serializeTimer(t: TimerDoc): SerializedTimer {
  return {
    id: String(t._id),
    shop: t.shop,
    name: t.name,
    description: t.description,
    startAt: new Date(t.startAt).toISOString(),
    endAt: new Date(t.endAt).toISOString(),
    color: t.color,
    size: t.size,
    position: t.position,
    urgencyType: t.urgencyType,
    urgencyThresholdMinutes: t.urgencyThresholdMinutes,
  };
}
