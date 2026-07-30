"use client";

import { Card } from "@/types";
import { useEffect, useState } from "react";

type CardPreview = {
  url: string;
  isLoading: boolean;
  error: string | null;
};

export const useCardPreview = (card: Card): CardPreview => {
  const [preview, setPreview] = useState<CardPreview>({
    url: "",
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    let objectUrl = "";

    const loadPreview = async () => {
      setPreview((current) => ({
        ...current,
        isLoading: true,
        error: null,
      }));

      try {
        const response = await fetch("/api/cards", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(card),
          signal: controller.signal,
        });

        if (!response.ok)
          throw new Error("Card preview could not be rendered.");

        objectUrl = URL.createObjectURL(await response.blob());
        if (!active) {
          URL.revokeObjectURL(objectUrl);
          return;
        }

        setPreview({ url: objectUrl, isLoading: false, error: null });
      } catch (error) {
        if (!active || controller.signal.aborted) return;

        setPreview({
          url: "",
          isLoading: false,
          error:
            error instanceof Error
              ? error.message
              : "Card preview could not be rendered.",
        });
      }
    };

    loadPreview();

    return () => {
      active = false;
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [card]);

  return preview;
};
