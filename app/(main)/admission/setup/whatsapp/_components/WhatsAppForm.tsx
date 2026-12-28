import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import DeleteButton from "@/app/(main)/_components/DeleteButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  createWhatsAppMutationFn,
  deleteWhatsAppMutationFn,
  updateWhatsAppMutationFn,
  withdrawWhatsAppMutationFn,
} from "@/lib/api";
import type { WhatsAppTemplateType } from "@/lib/types";
import { formatDateTime } from "../../../_components/format";
import BodyField from "../../_components/BodyField";
import type { MessageStep } from "../../_components/message";
import MessageEditor from "../../_components/MessageEditor";
import WhenFields from "../../_components/WhenFields";
import SettingsGroup from "../../journey/_components/SettingsGroup";
import {
  createWhatsApp,
  WHATSAPP_KEY,
  whatsAppSchema,
  STATUS_VARIANTS,
  type WhatsAppErrors,
} from "./whatsapp";
import WhatsAppPreview from "./WhatsAppPreview";

export default function WhatsAppForm({
  step,
  message,
  onClose,
}: {
  step: MessageStep;
  message?: WhatsAppTemplateType;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState(() => {
    if (!message) return createWhatsApp(step);
    const { step_id, on, trigger, after, unit, body } = message;
    return { step_id, on, trigger, after, unit, body };
  });
  const [errors, setErrors] = useState<WhatsAppErrors>({});
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: WHATSAPP_KEY });
  const save = useMutation({
    mutationFn: (submit: boolean) => {
      const data = { ...draft, body: draft.body.trim(), submit };
      return message
        ? updateWhatsAppMutationFn(message.id, data)
        : createWhatsAppMutationFn(data);
    },
    onSuccess: async () => {
      await refresh();
      onClose();
    },
  });
  const withdraw = useMutation({
    mutationFn: withdrawWhatsAppMutationFn,
    onSuccess: refresh,
  });
  const isPending = message?.status === "pending";
  const needsApproval = !isPending && draft.body.trim() !== message?.live_body;

  function change(changes: Partial<typeof draft>) {
    setDraft({ ...draft, ...changes });
  }

  function handleSave(submit: boolean) {
    const result = whatsAppSchema.safeParse(draft);
    setErrors(result.success ? {} : z.flattenError(result.error).fieldErrors);
    if (result.success) save.mutate(submit);
  }

  return (
    <MessageEditor
      formId="whatsapp-form"
      error={save.error}
      isPending={save.isPending}
      submitLabel={needsApproval ? "Submit for approval" : "Save"}
      actions={
        needsApproval && (
          <Button
            type="button"
            variant="outline"
            disabled={save.isPending}
            onClick={() => handleSave(false)}
          >
            Save draft
          </Button>
        )
      }
      onSubmit={() => handleSave(needsApproval)}
      preview={<WhatsAppPreview message={message} body={draft.body} />}
    >
      <SettingsGroup title="Approval">
        {message && (
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={STATUS_VARIANTS[message.status]}>
              {message.status_label}
            </Badge>
            {isPending && message.submitted_at && (
              <span className="text-muted-foreground">
                Submitted {formatDateTime(message.submitted_at)}
              </span>
            )}
          </div>
        )}
        {message?.review_note && (
          <p className="text-destructive">{message.review_note}</p>
        )}
        <p className="text-muted-foreground">
          {isPending
            ? "WhatsApp is reviewing this text. The answer shows here once it's in. To change the text, withdraw it first."
            : "WhatsApp only carries texts it has approved. Submit yours for review; it starts sending once it's approved."}
        </p>
        {message?.live_body && message.live_body !== draft.body.trim() && (
          <div className="rounded-lg bg-muted p-3">
            <p className="text-xs font-semibold text-muted-foreground">
              Still sent until the new text is approved
            </p>
            <p className="mt-1 whitespace-pre-wrap wrap-anywhere">
              {message.live_body}
            </p>
          </div>
        )}
        {isPending && (
          <Button
            type="button"
            variant="outline"
            className="w-fit"
            disabled={withdraw.isPending}
            onClick={() => withdraw.mutate(message.id)}
          >
            {withdraw.isPending ? "Withdrawing..." : "Withdraw"}
          </Button>
        )}
        {withdraw.error && (
          <p role="alert" className="text-destructive">
            {withdraw.error.message}
          </p>
        )}
      </SettingsGroup>

      <SettingsGroup title="Message">
        <BodyField
          id="whatsapp-body"
          value={draft.body}
          error={errors.body?.[0]}
          readOnly={isPending}
          context={{
            channel: "whatsapp",
            step_id: step.id,
            step: step.title,
            trigger: draft.trigger,
          }}
          onChange={(body) => change({ body })}
          onUse={({ body }) => change({ body })}
        >
          Every school sends from Arrivee&apos;s WhatsApp number, so name your
          school. Wrap words in *stars* to make them bold. If a detail
          isn&apos;t known for a family, their message isn&apos;t sent.
        </BodyField>
      </SettingsGroup>

      <WhenFields
        noun="message"
        timing={draft}
        error={errors.after?.[0]}
        onChange={change}
      />
      {draft.trigger !== "staff" && draft.after > 0 && (
        <p className="-mt-3 text-muted-foreground">
          A message due at night goes at 9 the next morning.
        </p>
      )}

      {message && (
        <SettingsGroup title="This message">
          <DeleteButton
            name="message"
            showName
            description="Families stop getting it. The ones already sent stay in Messages to families."
            mutationFn={() => deleteWhatsAppMutationFn(message.id)}
            onDeleted={async () => {
              await refresh();
              onClose();
            }}
          />
        </SettingsGroup>
      )}
    </MessageEditor>
  );
}
