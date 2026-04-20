import { useEffect, useMemo, useState } from "react";
import {
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
  json,
} from "@remix-run/node";
import { useFetcher, useLoaderData } from "@remix-run/react";
import {
  Badge,
  Banner,
  BlockStack,
  Button,
  Card,
  EmptyState,
  IndexTable,
  Modal,
  Page,
  Text,
  useIndexResourceState,
} from "@shopify/polaris";
import { TitleBar, useAppBridge } from "@shopify/app-bridge-react";

import { authenticate } from "../shopify.server";
import { serializeTimer } from "../models/timer.server";
import { getTimersForShop, createTimer, updateTimer, deleteTimer } from "../services/timer.service";
import { timerStatus, type SerializedTimer } from "../lib/timer-utils";
import {
  emptyTimerForm,
  type TimerFormValue,
} from "../components/TimerForm";
import { TimersTable } from "../components/TimersTable";
import { TimerModals } from "../components/TimerModals";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const docs = await getTimersForShop(session.shop);
  const timers = docs.map((d) => serializeTimer(d as any));
  return json({ timers });
};

function combine(date: string, time: string): Date {
  return new Date(`${date}T${time || "00:00"}:00`);
}

function validate(form: TimerFormValue): { ok: true } | { ok: false; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  if (!form.name.trim()) errors.name = "Required";
  if (!form.startDate) errors.startDate = "Required";
  if (!form.endDate) errors.endDate = "Required";
  const start = combine(form.startDate, form.startTime);
  const end = combine(form.endDate, form.endTime);
  if (form.startDate && isNaN(start.getTime())) errors.startDate = "Invalid";
  if (form.endDate && isNaN(end.getTime())) errors.endDate = "Invalid";
  if (!errors.startDate && !errors.endDate && end <= start) {
    errors.endDate = "End must be after start";
  }
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true };
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const fd = await request.formData();
  const intent = fd.get("intent");

  if (intent === "delete") {
    const id = String(fd.get("id"));
    await deleteTimer(id, session.shop);
    return json({ ok: true, intent });
  }

  const form: TimerFormValue = {
    name: String(fd.get("name") || "").trim(),
    description: String(fd.get("description") || "").trim(),
    startDate: String(fd.get("startDate") || ""),
    startTime: String(fd.get("startTime") || ""),
    endDate: String(fd.get("endDate") || ""),
    endTime: String(fd.get("endTime") || ""),
    color: String(fd.get("color") || "#000000"),
    size: (fd.get("size") as TimerFormValue["size"]) || "medium",
    position: (fd.get("position") as TimerFormValue["position"]) || "top",
    urgencyType:
      (fd.get("urgencyType") as TimerFormValue["urgencyType"]) || "color_pulse",
  };

  const v = validate(form);
  if (!v.ok) return json({ ok: false, errors: v.errors }, { status: 400 });

  const payload = {
    shop: session.shop,
    name: form.name,
    description: form.description,
    startAt: combine(form.startDate, form.startTime),
    endAt: combine(form.endDate, form.endTime),
    color: form.color,
    size: form.size,
    position: form.position,
    urgencyType: form.urgencyType,
  };

  if (intent === "update") {
    const id = String(fd.get("id"));
    await updateTimer(id, session.shop, payload);
    return json({ ok: true, intent });
  }

  // create
  await createTimer(session.shop, payload);
  return json({ ok: true, intent });
};



export default function TimersIndex() {
  const { timers } = useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof action>();
  const shopify = useAppBridge();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<TimerFormValue>(emptyTimerForm());
  const [confirmDelete, setConfirmDelete] = useState<SerializedTimer | null>(null);

  const submitting = fetcher.state !== "idle";
  const errors = (fetcher.data && "errors" in fetcher.data ? fetcher.data.errors : undefined) as
    | Record<string, string>
    | undefined;

  useEffect(() => {
    if (fetcher.state === "idle" && fetcher.data && "ok" in fetcher.data && fetcher.data.ok) {
      const intent = (fetcher.data as any).intent;
      if (intent === "delete") {
        setConfirmDelete(null);
        shopify.toast.show("Timer deleted");
      } else {
        setModalOpen(false);
        setEditingId(null);
        shopify.toast.show(intent === "update" ? "Timer updated" : "Timer created");
      }
    }
  }, [fetcher.state, fetcher.data, shopify]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyTimerForm());
    setModalOpen(true);
  };

  const openEdit = (t: SerializedTimer) => {
    const start = new Date(t.startAt);
    const end = new Date(t.endAt);
    setEditingId(t.id);
    setForm({
      name: t.name,
      description: t.description,
      startDate: start.toISOString().slice(0, 10),
      startTime: start.toTimeString().slice(0, 5),
      endDate: end.toISOString().slice(0, 10),
      endTime: end.toTimeString().slice(0, 5),
      color: t.color,
      size: t.size as any,
      position: t.position as any,
      urgencyType: t.urgencyType as any,
    });
    setModalOpen(true);
  };

  const submitForm = () => {
    const fd = new FormData();
    fd.set("intent", editingId ? "update" : "create");
    if (editingId) fd.set("id", editingId);
    Object.entries(form).forEach(([k, v]) => fd.set(k, v));
    fetcher.submit(fd, { method: "post" });
  };

  const submitDelete = () => {
    if (!confirmDelete) return;
    const fd = new FormData();
    fd.set("intent", "delete");
    fd.set("id", confirmDelete.id);
    fetcher.submit(fd, { method: "post" });
  };



  return (
    <Page>
      <TitleBar title="Countdown Timer Manager">
        <button variant="primary" onClick={openCreate}>
          Create timer
        </button>
      </TitleBar>

      <BlockStack gap="500">
        <Card padding="0">
          {timers.length === 0 ? (
            <EmptyState
              heading="Create your first countdown timer"
              action={{ content: "Create timer", onAction: openCreate }}
              image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
            >
              <p>Drive urgency on your product pages with scheduled promotions.</p>
            </EmptyState>
          ) : (
            <TimersTable 
              timers={timers as any} 
              onEdit={openEdit} 
              onDelete={setConfirmDelete} 
            />
          )}
        </Card>
      </BlockStack>

      <TimerModals
        modalOpen={modalOpen}
        editingId={editingId}
        form={form}
        setForm={setForm}
        errors={errors}
        submitting={submitting}
        onCloseForm={() => setModalOpen(false)}
        onSubmitForm={submitForm}
        confirmDelete={confirmDelete}
        onCloseDelete={() => setConfirmDelete(null)}
        onSubmitDelete={submitDelete}
      />
    </Page>
  );
}
