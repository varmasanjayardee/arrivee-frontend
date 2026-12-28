import { useState, type FormEvent } from "react";
import { Download } from "lucide-react";
import DownloadButton from "@/app/(main)/_components/DownloadButton";
import FormField from "@/app/(main)/_components/FormField";
import FormFooter from "@/app/(main)/_components/FormFooter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { importLeadsMutationFn, leadSampleQueryFn } from "@/lib/api";
import { formatCount } from "../../_components/format";

const MAX_MB = 5;

function getFileError(file?: File) {
  if (!file) return "Choose the Excel file to upload";
  if (!file.name.toLowerCase().endsWith(".xlsx")) {
    return "Choose an Excel file that ends in .xlsx";
  }
  if (file.size > MAX_MB * 1024 * 1024) {
    return `Choose a file of ${MAX_MB} MB or less`;
  }
}

export default function LeadUpload({ onClose }: { onClose: () => void }) {
  const [file, setFile] = useState<File>();
  const [fileError, setFileError] = useState<string>();
  const { mutate, reset, data, isPending, error } = useAdmissionMutation(
    importLeadsMutationFn,
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = getFileError(file);
    setFileError(problem);
    if (file && !problem) mutate(file);
  }

  return (
    <>
      <form
        id="lead-upload-form"
        noValidate
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 text-sm"
      >
        <section className="flex flex-col items-start gap-3">
          <h3 className="text-[0.9375rem] font-bold">1. Fill in the sample</h3>
          <p className="text-muted-foreground">
            It has example leads to replace with yours. The Choices sheet lists
            your campuses, grades and sources. Only the parent&apos;s name and
            email are required.
          </p>
          <DownloadButton
            type="button"
            variant="outline"
            icon={<Download />}
            queryFn={leadSampleQueryFn}
          >
            Download sample
          </DownloadButton>
        </section>
        <section className="flex flex-col gap-3">
          <h3 className="text-[0.9375rem] font-bold">2. Upload it</h3>
          <FormField id="lead-file" label="Excel file" error={fileError}>
            <Input
              id="lead-file"
              type="file"
              accept=".xlsx"
              aria-invalid={!!fileError}
              aria-describedby="lead-file-error"
              onChange={(event) => {
                setFile(event.target.files?.[0]);
                setFileError(undefined);
                reset();
              }}
            />
          </FormField>
          <p className="text-muted-foreground">
            Each lead goes to a counsellor at its campus. Leads without a campus
            or a free counsellor stay unassigned. No email is sent to these
            families.
          </p>
        </section>
        {data && (
          <section role="status" className="flex flex-col gap-3">
            <p
              className={
                data.added
                  ? "font-semibold text-success"
                  : "font-semibold text-destructive"
              }
            >
              {data.added
                ? `${formatCount(data.added, "lead")} added`
                : "No leads added"}
            </p>
            {data.failed.length > 0 && (
              <>
                <p>
                  {formatCount(data.failed.length, "row")} left out. Fix them in
                  the file and upload it again: leads already added are not
                  added twice.
                </p>
                <ul className="divide-y rounded-lg border">
                  {data.failed.map(({ row, name, message }) => (
                    <li key={row} className="p-3 wrap-anywhere">
                      <p className="font-semibold">
                        Row {row}
                        {name && `: ${name}`}
                      </p>
                      <p className="text-muted-foreground">{message}</p>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        )}
      </form>
      {data ? (
        <div className="p-4">
          <Button className="w-full" onClick={onClose}>
            Done
          </Button>
        </div>
      ) : (
        <FormFooter
          formId="lead-upload-form"
          error={error}
          isPending={isPending}
          label="Upload leads"
          pendingLabel="Uploading..."
        />
      )}
    </>
  );
}
