import { Badge, BlockStack, Button, IndexTable, Text, useIndexResourceState } from "@shopify/polaris";
import { useMemo } from "react";
import { timerStatus, type SerializedTimer } from "../lib/timer-utils";

function fmt(d: string) {
  return new Date(d).toLocaleString();
}

function statusBadge(s: "upcoming" | "active" | "expired") {
  if (s === "active") return <Badge tone="success">Active</Badge>;
  if (s === "upcoming") return <Badge tone="attention">Upcoming</Badge>;
  return <Badge>Expired</Badge>;
}

interface TimersTableProps {
  timers: SerializedTimer[];
  onEdit: (timer: SerializedTimer) => void;
  onDelete: (timer: SerializedTimer) => void;
}

export function TimersTable({ timers, onEdit, onDelete }: TimersTableProps) {
  const resourceName = useMemo(() => ({ singular: "timer", plural: "timers" }), []);
  const { selectedResources, allResourcesSelected, handleSelectionChange } =
    useIndexResourceState(timers as any);

  const rows = timers.map((t, i) => {
    const status = timerStatus({ startAt: new Date(t.startAt), endAt: new Date(t.endAt) });
    return (
      <IndexTable.Row id={t.id} key={t.id} position={i} selected={selectedResources.includes(t.id)}>
        <IndexTable.Cell>
          <BlockStack gap="050">
            <Text as="span" variant="bodyMd" fontWeight="semibold">
              {t.name}
            </Text>
            {t.description ? (
              <Text as="span" variant="bodySm" tone="subdued">
                {t.description}
              </Text>
            ) : null}
          </BlockStack>
        </IndexTable.Cell>
        <IndexTable.Cell>
          <Text as="span" variant="bodySm">
            {fmt(t.startAt)}
          </Text>
        </IndexTable.Cell>
        <IndexTable.Cell>
          <Text as="span" variant="bodySm">
            {fmt(t.endAt)}
          </Text>
        </IndexTable.Cell>
        <IndexTable.Cell>{statusBadge(status)}</IndexTable.Cell>
        <IndexTable.Cell>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button onClick={() => onEdit(t)} variant="plain">
              Edit
            </Button>
            <Button onClick={() => onDelete(t)} variant="plain" tone="critical">
              Delete
            </Button>
          </div>
        </IndexTable.Cell>
      </IndexTable.Row>
    );
  });

  return (
    <IndexTable
      resourceName={resourceName}
      itemCount={timers.length}
      selectedItemsCount={allResourcesSelected ? "All" : selectedResources.length}
      onSelectionChange={handleSelectionChange}
      selectable={false}
      headings={[
        { title: "Name" },
        { title: "Start" },
        { title: "End" },
        { title: "Status" },
        { title: "" },
      ]}
    >
      {rows}
    </IndexTable>
  );
}
