import { Timer, type TimerDoc } from "../models/timer.server";

export async function getTimersForShop(shop: string) {
  return await Timer.find({ shop }).sort({ startAt: -1 }).lean();
}

export async function getActiveTimerForShop(shop: string) {
  const now = new Date();
  return await Timer.findOne({
    shop,
    startAt: { $lte: now },
    endAt: { $gte: now },
  })
    .sort({ endAt: 1 })
    .lean();
}

export async function createTimer(shop: string, payload: any) {
  return await Timer.create({ shop, ...payload });
}

export async function updateTimer(id: string, shop: string, payload: any) {
  return await Timer.updateOne({ _id: id, shop }, { $set: payload });
}

export async function deleteTimer(id: string, shop: string) {
  return await Timer.deleteOne({ _id: id, shop });
}
