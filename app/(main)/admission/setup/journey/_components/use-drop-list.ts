import { useEffect, useState, type DragEvent } from "react";
import type { JourneyFieldType } from "@/lib/types";

export type Drag =
  | { kind: "step" | "section" | "field"; id: string }
  | { kind: "new-field"; type: JourneyFieldType }
  | { kind: "option"; index: number };

const DRAG_END = "journey-drag-end";
let current: Drag | null = null;

// The selector names the parent to show as the drag picture, for handles.
export function getDragProps(drag: Drag, imageSelector?: string) {
  return {
    draggable: true,
    onDragStart: (event: DragEvent) => {
      event.stopPropagation();
      current = drag;
      event.dataTransfer.effectAllowed = "copyMove";
      event.dataTransfer.setData("text/plain", drag.kind);
      const image = imageSelector && event.currentTarget.closest(imageSelector);
      if (image) event.dataTransfer.setDragImage(image, 24, 24);
    },
    onDragEnd: () => {
      current = null;
      window.dispatchEvent(new Event(DRAG_END));
    },
  };
}

export type DropList = ReturnType<typeof useDropList>;

export function useDropList(
  kinds: Drag["kind"][],
  onDrop: (drag: Drag, index: number) => void,
) {
  const [dropIndex, setDropIndex] = useState<number | null>(null);

  useEffect(() => {
    const clear = () => setDropIndex(null);
    window.addEventListener(DRAG_END, clear);
    return () => window.removeEventListener(DRAG_END, clear);
  }, []);

  const isAccepted = () => !!current && kinds.includes(current.kind);

  const getItemProps = (index: number, axis: "x" | "y" = "y") => ({
    onDragOver: (event: DragEvent) => {
      if (!isAccepted()) return;
      event.preventDefault();
      event.stopPropagation();
      const box = event.currentTarget.getBoundingClientRect();
      const isAfter =
        axis === "x"
          ? event.clientX > box.left + box.width / 2
          : event.clientY > box.top + box.height / 2;
      setDropIndex(index + (isAfter ? 1 : 0));
    },
  });

  const getListProps = (count: number) => ({
    onDragOver: (event: DragEvent) => {
      if (!isAccepted()) return;
      event.preventDefault();
      setDropIndex((index) => index ?? count);
    },
    onDragLeave: (event: DragEvent) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node)) {
        setDropIndex(null);
      }
    },
    onDrop: (event: DragEvent) => {
      if (!isAccepted() || !current) return;
      event.preventDefault();
      event.stopPropagation();
      setDropIndex(null);
      onDrop(current, dropIndex ?? count);
    },
  });

  return { dropIndex, getItemProps, getListProps };
}
