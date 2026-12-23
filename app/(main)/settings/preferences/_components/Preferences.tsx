"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import { ArriveePageLoader } from "@/components/loader";
import { Button } from "@/components/ui/button";
import { useAuthContext } from "@/context/auth-provider";
import { usePreferences } from "@/hooks/use-preferences";
import { updatePreferencesMutationFn } from "@/lib/api";
import type { PreferencesType } from "@/lib/types";
import { ACCENTS, applyLook, followLook } from "@/lib/theme";
import SettingsHeading from "../../_components/SettingsHeading";
import PreferencesPreview from "./PreferencesPreview";

const THEMES = [
  { value: "light", label: "Light", hint: "Clean and bright", icon: Sun },
  {
    value: "dark",
    label: "Dark",
    hint: "Easy on the eyes in low light",
    icon: Moon,
  },
  {
    value: "system",
    label: "System",
    hint: "Follows your device",
    icon: Monitor,
  },
] as const;

export default function Preferences() {
  const queryClient = useQueryClient();
  const { data: auth } = useAuthContext();
  const { data: saved, error, refetch } = usePreferences();
  const [draft, setDraft] = useState<PreferencesType>();
  const save = useMutation({
    mutationFn: updatePreferencesMutationFn,
    onSuccess: (_, preferences) =>
      queryClient.setQueryData(["preferences"], preferences),
  });
  const desk = auth?.user.desk ?? null;
  const current = draft ?? saved;
  const isChanged =
    current?.theme !== saved?.theme || current?.accent !== saved?.accent;

  // Show the choice on the whole app at once, and put the saved look back on leaving.
  useEffect(() => {
    if (!draft) return;
    const stopFollowing = followLook({ ...draft, desk });
    return () => {
      stopFollowing();
      const preferences = queryClient.getQueryData<PreferencesType>([
        "preferences",
      ]);
      if (preferences) applyLook({ ...preferences, desk });
    };
  }, [draft, desk, queryClient]);

  // Next.js keeps a page's state after you leave it, so drop the unsaved choice.
  useEffect(() => () => setDraft(undefined), []);

  function handleChange(changes: Partial<PreferencesType>) {
    if (!current) return;
    setDraft({ ...current, ...changes });
    save.reset();
  }

  function getStatus() {
    if (save.error) return `Not saved: ${save.error.message}`;
    if (isChanged) return "Not saved yet: leaving puts the old look back.";
    if (save.isSuccess) return "Saved. It's on every device you sign in on.";
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <SettingsHeading
        title="Preferences"
        description="Make Arrivee look the way you like. It follows you to any device you sign in on."
      />
      {error && !saved && (
        <div role="alert" className="flex flex-col items-start gap-3">
          <p className="text-destructive">{error.message}</p>
          <Button variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      )}
      {!saved && !error && <ArriveePageLoader isFullScreen={false} />}
      {current && (
        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-8 rounded-xl border bg-card p-6 lg:col-span-5">
            <fieldset disabled={save.isPending}>
              <legend className="font-semibold">Appearance</legend>
              <p className="mt-1 text-sm text-muted-foreground">
                Light, dark, or whatever your device is set to.
              </p>
              <div className="mt-4 grid gap-2 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                {THEMES.map(({ value, label, hint, icon: Icon }) => (
                  <label
                    key={value}
                    className="group relative flex cursor-pointer flex-col items-start gap-2 rounded-xl border p-4 transition-colors hover:bg-muted has-checked:border-highlight has-checked:bg-highlight-soft has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
                  >
                    <input
                      type="radio"
                      name="theme"
                      className="sr-only"
                      checked={current.theme === value}
                      onChange={() => handleChange({ theme: value })}
                    />
                    <span className="flex w-full items-center justify-between">
                      <Icon className="size-5 text-muted-foreground group-has-checked:text-highlight" />
                      <Check className="hidden size-4 text-highlight group-has-checked:block" />
                    </span>
                    <span className="text-sm font-semibold">{label}</span>
                    <span className="text-xs text-muted-foreground">
                      {hint}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset disabled={save.isPending}>
              <legend className="font-semibold">Accent colour</legend>
              <p className="mt-1 text-sm text-muted-foreground">
                Colours the buttons and what&apos;s selected. Arrivee is your
                dashboard&apos;s own colour.
              </p>
              <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-7 lg:grid-cols-4">
                {ACCENTS.map(({ value, label }) => (
                  <label
                    key={value}
                    className="group relative flex cursor-pointer flex-col items-center gap-2 p-2 text-xs text-muted-foreground has-checked:font-semibold has-checked:text-foreground has-focus-visible:underline"
                  >
                    <input
                      type="radio"
                      name="accent"
                      className="sr-only"
                      checked={current.accent === value}
                      onChange={() => handleChange({ accent: value })}
                    />
                    <span
                      data-accent={value || undefined}
                      data-desk={value ? undefined : desk}
                      className="flex size-11 items-center justify-center rounded-full border bg-(--accent-strong) text-white ring-offset-2 ring-offset-card transition-shadow group-hover:ring-2 group-hover:ring-border group-has-checked:ring-2 group-has-checked:ring-highlight"
                    >
                      <Check className="hidden size-5 group-has-checked:block" />
                    </span>
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="flex flex-wrap items-center gap-3 border-t pt-6">
              <Button
                disabled={!isChanged || save.isPending}
                onClick={() => save.mutate(current)}
              >
                {save.isPending ? "Saving..." : "Save preferences"}
              </Button>
              <p
                role={save.error ? "alert" : "status"}
                className={`text-sm ${save.error ? "text-destructive" : "text-muted-foreground"}`}
              >
                {getStatus()}
              </p>
            </div>
          </div>
          <PreferencesPreview
            name={auth?.user.name || auth?.user.email || ""}
            role={auth?.user.role ?? ""}
          />
        </div>
      )}
    </div>
  );
}
