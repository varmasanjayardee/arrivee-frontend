"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

export default function DeleteButton({
  name,
  description,
  showName = false,
  mutationFn,
  onDeleted,
}: {
  name: string;
  description: string;
  showName?: boolean;
  mutationFn: () => Promise<void>;
  onDeleted: () => Promise<void>;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const { mutate, reset, isPending, error } = useMutation({
    mutationFn,
    onSuccess: async () => {
      await onDeleted();
      setIsOpen(false);
    },
  });

  function handleOpenChange(open: boolean) {
    reset();
    setIsOpen(open);
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger
        render={
          <Button
            variant={showName ? "outline" : "ghost"}
            size={showName ? "default" : "icon"}
            aria-label={`Delete ${name}`}
          />
        }
      >
        <Trash2 />
        {showName && `Delete ${name}`}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {name}?</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error.message}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isPending}
            onClick={() => mutate()}
          >
            {isPending ? "Deleting..." : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
