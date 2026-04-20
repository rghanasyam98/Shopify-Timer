import { Banner, BlockStack, Modal, Text } from "@shopify/polaris";
import { TimerForm, type TimerFormValue } from "./TimerForm";
import type { SerializedTimer } from "../lib/timer-utils";

interface TimerModalsProps {
  // Form Modal Props
  modalOpen: boolean;
  editingId: string | null;
  form: TimerFormValue;
  setForm: (val: TimerFormValue) => void;
  errors?: Record<string, string>;
  submitting: boolean;
  onCloseForm: () => void;
  onSubmitForm: () => void;

  // Delete Modal Props
  confirmDelete: SerializedTimer | null;
  onCloseDelete: () => void;
  onSubmitDelete: () => void;
}

export function TimerModals({
  modalOpen,
  editingId,
  form,
  setForm,
  errors,
  submitting,
  onCloseForm,
  onSubmitForm,
  confirmDelete,
  onCloseDelete,
  onSubmitDelete,
}: TimerModalsProps) {
  return (
    <>
      <Modal
        open={modalOpen}
        onClose={onCloseForm}
        title={editingId ? "Edit timer" : "Create New Timer"}
        primaryAction={{
          content: editingId ? "Save changes" : "Create timer",
          onAction: onSubmitForm,
          loading: submitting,
        }}
        secondaryActions={[{ content: "Cancel", onAction: onCloseForm }]}
      >
        <Modal.Section>
          {errors && Object.keys(errors).length > 0 ? (
            <BlockStack gap="300">
              <Banner tone="critical" title="Please fix the errors below" />
              <TimerForm value={form} onChange={setForm} errors={errors} />
            </BlockStack>
          ) : (
            <TimerForm value={form} onChange={setForm} errors={errors} />
          )}
        </Modal.Section>
      </Modal>

      <Modal
        open={!!confirmDelete}
        onClose={onCloseDelete}
        title="Delete timer?"
        primaryAction={{
          content: "Delete",
          destructive: true,
          onAction: onSubmitDelete,
          loading: submitting,
        }}
        secondaryActions={[
          { content: "Cancel", onAction: onCloseDelete },
        ]}
      >
        <Modal.Section>
          <Text as="p">
            Are you sure you want to delete{" "}
            <Text as="span" fontWeight="semibold">
              {confirmDelete?.name}
            </Text>
            ? This cannot be undone.
          </Text>
        </Modal.Section>
      </Modal>
    </>
  );
}
