import { useEffect, useState } from "react";
import {
  BlockStack,
  ColorPicker,
  FormLayout,
  InlineStack,
  Select,
  Text,
  TextField,
  type HSBAColor,
} from "@shopify/polaris";
import { hexToHsb, hsbToHex } from "./colors";

export type TimerFormValue = {
  name: string;
  description: string;
  startDate: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endDate: string;
  endTime: string;
  color: string; // hex
  size: "small" | "medium" | "large";
  position: "top" | "middle" | "bottom";
  urgencyType: "color_pulse" | "banner" | "none";
};

export const emptyTimerForm = (): TimerFormValue => {
  const now = new Date();
  const end = new Date(now.getTime() + 60 * 60 * 1000);
  const isoDate = (d: Date) => d.toISOString().slice(0, 10);
  const isoTime = (d: Date) => d.toTimeString().slice(0, 5);
  return {
    name: "",
    description: "",
    startDate: isoDate(now),
    startTime: isoTime(now),
    endDate: isoDate(end),
    endTime: isoTime(end),
    color: "#000000",
    size: "medium",
    position: "top",
    urgencyType: "color_pulse",
  };
};

type Props = {
  value: TimerFormValue;
  onChange: (v: TimerFormValue) => void;
  errors?: Partial<Record<keyof TimerFormValue, string>>;
};

export function TimerForm({ value, onChange, errors }: Props) {
  const [hsb, setHsb] = useState<HSBAColor>(() => hexToHsb(value.color));

  useEffect(() => {
    setHsb(hexToHsb(value.color));
  }, [value.color]);

  const set = <K extends keyof TimerFormValue>(k: K, v: TimerFormValue[K]) =>
    onChange({ ...value, [k]: v });

  return (
    <FormLayout>
      <TextField
        label="Timer name"
        value={value.name}
        onChange={(v) => set("name", v)}
        autoComplete="off"
        requiredIndicator
        error={errors?.name}
        placeholder="Enter timer name"
      />

      <FormLayout.Group>
        <TextField
          label="Start date"
          type="date"
          value={value.startDate}
          onChange={(v) => set("startDate", v)}
          autoComplete="off"
          error={errors?.startDate}
        />
        <TextField
          label="Start time"
          type="time"
          value={value.startTime}
          onChange={(v) => set("startTime", v)}
          autoComplete="off"
          error={errors?.startTime}
        />
      </FormLayout.Group>

      <FormLayout.Group>
        <TextField
          label="End date"
          type="date"
          value={value.endDate}
          onChange={(v) => set("endDate", v)}
          autoComplete="off"
          error={errors?.endDate}
        />
        <TextField
          label="End time"
          type="time"
          value={value.endTime}
          onChange={(v) => set("endTime", v)}
          autoComplete="off"
          error={errors?.endTime}
        />
      </FormLayout.Group>

      <TextField
        label="Promotion description"
        value={value.description}
        onChange={(v) => set("description", v)}
        autoComplete="off"
        multiline={3}
        placeholder="Enter promotion details"
      />

      <BlockStack gap="200">
        <Text as="span" variant="bodyMd">
          Color
        </Text>
        <InlineStack gap="400" blockAlign="center">
          <ColorPicker
            color={hsb}
            onChange={(c) => {
              setHsb(c);
              set("color", hsbToHex(c));
            }}
          />
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 8,
              background: value.color,
              border: "1px solid #c9cccf",
            }}
          />
          <Text as="span" variant="bodyMd" tone="subdued">
            {value.color.toUpperCase()}
          </Text>
        </InlineStack>
      </BlockStack>

      <FormLayout.Group>
        <Select
          label="Timer size"
          options={[
            { label: "Small", value: "small" },
            { label: "Medium", value: "medium" },
            { label: "Large", value: "large" },
          ]}
          value={value.size}
          onChange={(v) => set("size", v as TimerFormValue["size"])}
        />
        <Select
          label="Timer position"
          options={[
            { label: "Top", value: "top" },
            { label: "Middle", value: "middle" },
            { label: "Bottom", value: "bottom" },
          ]}
          value={value.position}
          onChange={(v) => set("position", v as TimerFormValue["position"])}
        />
      </FormLayout.Group>

      <Select
        label="Urgency notification"
        options={[
          { label: "Color pulse", value: "color_pulse" },
          { label: "Notification banner", value: "banner" },
          { label: "None", value: "none" },
        ]}
        value={value.urgencyType}
        onChange={(v) =>
          set("urgencyType", v as TimerFormValue["urgencyType"])
        }
      />
    </FormLayout>
  );
}
