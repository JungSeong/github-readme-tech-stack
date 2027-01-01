"use client";

import { Card } from "@/types";
import { useEffect, useState } from "react";

type CardPreview = {
  url: string;
  isLoading: boolean;
  error: string | null;
};

export const useCardPreview = (card: Card, delay = 0): CardPreview => {
  const [preview, setPreview] = useState<CardPreview>({
    url: "",
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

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

        const blob = await response.blob();
        if (!active) return;

        setPreview({
          url: URL.createObjectURL(blob),
          isLoading: false,
          error: null,
        });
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

    const timer = window.setTimeout(loadPreview, delay);

    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [card, delay]);

  // Keep the previous card visible while the next render is in flight.
  useEffect(() => {
    const url = preview.url;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [preview.url]);

  return preview;
};
