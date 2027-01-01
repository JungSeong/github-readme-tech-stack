"use client";

import PageFive from "@/components/form/PageFive";
import PageFour from "@/components/form/PageFour";
import PageOne from "@/components/form/PageOne";
import PageSeven from "@/components/form/PageSeven";
import PageSix from "@/components/form/PageSix";
import PageThree from "@/components/form/PageThree";
import PageTwo from "@/components/form/PageTwo";
import { cardPresets } from "@/const/card-presets";
import { INITIAL_CARD } from "@/const/card";
import { useMultistepForm } from "@/hooks/useMultistepForm";
import { Badge, BadgeDataTransfer, Card, Line } from "@/types";
import {
  FC,
  ReactNode,
  createContext,
  useCallback,
  useEffect,
  useState,
} from "react";

const LEGACY_CARD_STORAGE_KEY = "github-readme-tech-stack:card:v1";
const CARD_STORAGE_KEY = "github-readme-tech-stack:cards:v2";
const CARD_STORAGE_VERSION = 2;

type SavedCardEntry = {
  name: string;
  card: Card;
  updatedAt: string;
};

type StoredCardCollection = {
  version: number;
  activeName?: string;
  cards: SavedCardEntry[];
};

const normalizeCard = (savedCard: Partial<Card>): Card => {
  const initialCard = structuredClone(INITIAL_CARD);
  const savedLines = Array.isArray(savedCard.lines) ? savedCard.lines : [];

  const lines = savedLines.length
    ? savedLines.map((line, lineIndex) => ({
        lineNumber: lineIndex + 1,
        subtitleId:
          Number.isFinite(line.subtitleId) && line.subtitleId > 0
            ? line.subtitleId
            : lineIndex + 1,
        sectionLineNumber:
          Number.isFinite(line.sectionLineNumber) && line.sectionLineNumber > 0
            ? line.sectionLineNumber
            : 1,
        subtitle: typeof line.subtitle === "string" ? line.subtitle : "",
        badges: Array.isArray(line.badges)
          ? line.badges.map((badge, position) => ({ ...badge, position }))
          : [],
      }))
    : initialCard.lines;

  return { ...initialCard, ...savedCard, lines };
};

const writeCardCollection = (cards: SavedCardEntry[], activeName?: string) => {
  const collection: StoredCardCollection = {
    version: CARD_STORAGE_VERSION,
    activeName,
    cards,
  };

  localStorage.setItem(CARD_STORAGE_KEY, JSON.stringify(collection));
};

export interface MultistepContextType {
  isFirstPage: boolean;
  isLastPage: boolean;
  currentPage: ReactNode;
  currentPageIndex: number;
  totalPages: number;
  previousPage: () => void;
  nextPage: () => void;
  card: Card;
  updateCard: (updated: Partial<Card>) => void;
  saveBadge: (
    lineNumber: number,
    badge: Omit<Badge, "position">,
    original?: Badge
  ) => void;
  removeBadge: (lineNumber: number, position: number) => void;
  grabbedBadge: BadgeDataTransfer | undefined;
  setGrabbedBadge: (grabbedBadge: BadgeDataTransfer | undefined) => void;
  insertBadge: (
    lineNumber: number,
    position: number,
    bdt: BadgeDataTransfer
  ) => void;
  localCards: { id: string; name: string }[];
  selectedCard?: Card;
  activeLocalName: string;
  cardName: string;
  setCardName: (name: string) => void;
  selectedCardId: string;
  setSelectedCardId: (name: string) => void;
  saveCard: (name: string) => boolean;
  renameCard: (name: string) => boolean;
  loadCard: (id?: string) => void;
  resetCard: () => void;
}

export const MultistepContext = createContext<MultistepContextType>(
  {} as MultistepContextType
);

interface MultistepProviderProps {
  children: ReactNode;
}

export const MultistepProvider: FC<MultistepProviderProps> = ({ children }) => {
  const [grabbedBadge, setGrabbedBadge] = useState<BadgeDataTransfer>();
  const [card, setCard] = useState<Card>(structuredClone(INITIAL_CARD));
  const [savedCards, setSavedCards] = useState<SavedCardEntry[]>([]);
  const [cardName, setCardName] = useState("");
  const [selectedCardId, setSelectedCardId] = useState("");
  // Previewing a choice or typing a name must not change the rename target.
  const [activeLocalName, setActiveLocalName] = useState("");

  const activateLocalCard = useCallback((name: string) => {
    setActiveLocalName(name);
    setCardName(name);
    setSelectedCardId(name ? "local:" + name : "");
  }, []);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(CARD_STORAGE_KEY);
      if (stored) {
        const collection = JSON.parse(stored) as Partial<StoredCardCollection>;
        const entries = Array.isArray(collection.cards)
          ? collection.cards
              .filter(
                (entry) =>
                  typeof entry?.name === "string" &&
                  entry.name.trim().length > 0 &&
                  entry.card !== undefined
              )
              .map((entry) => ({
                name: entry.name.trim(),
                card: normalizeCard(entry.card),
                updatedAt:
                  typeof entry.updatedAt === "string"
                    ? entry.updatedAt
                    : new Date(0).toISOString(),
              }))
          : [];

        if (collection.version === CARD_STORAGE_VERSION && entries.length) {
          setSavedCards(entries);

          const activeEntry = entries.find(
            (entry) => entry.name === collection.activeName
          );
          if (activeEntry) {
            activateLocalCard(activeEntry.name);
            setCard(structuredClone(activeEntry.card));
          }
          return;
        }
      }

      const legacyStored = localStorage.getItem(LEGACY_CARD_STORAGE_KEY);
      if (!legacyStored) return;

      const legacy = JSON.parse(legacyStored) as {
        version?: number;
        card?: Partial<Card>;
      };

      if (legacy.version === 1 && legacy.card) {
        const legacyCard = normalizeCard(legacy.card);
        const legacyName = legacyCard.title.trim() || "Saved Card";
        const entry: SavedCardEntry = {
          name: legacyName.slice(0, 40),
          card: legacyCard,
          updatedAt: new Date().toISOString(),
        };

        writeCardCollection([entry], entry.name);
        localStorage.removeItem(LEGACY_CARD_STORAGE_KEY);
        setSavedCards([entry]);
        activateLocalCard(entry.name);
        setCard(structuredClone(entry.card));
      }
    } catch {
      // Storage can be unavailable or contain invalid external data.
    }
  }, [activateLocalCard]);

  const {
    currentPage,
    currentPageIndex,
    isFirstPage,
    isLastPage,
    previousPage,
    nextPage,
    totalPages,
    goToPageFirst,
  } = useMultistepForm([
    <PageOne key={1} />,
    <PageTwo key={2} />,
    <PageThree key={3} />,
    <PageFour key={4} />,
    <PageFive key={5} />,
    <PageSix key={6} />,
    <PageSeven key={7} />,
  ]);

  /**
   * Updates the card in a way that none of the card's parameters is required.
   */
  const updateCard = useCallback(
    (updated: Partial<Card>) => setCard((prev) => ({ ...prev, ...updated })),
    []
  );

  /**
   * Updates a line with the specified lineNumber.
   * If the line with the lineNumber is not presented, it does nothing.
   */
  const updateLine = useCallback(
    (lineNumber: number, callback: (line: Line) => void) => {
      setCard((prev) => {
        // check whether the line exists
        const idx = prev.lines.findIndex((x) => x.lineNumber === lineNumber);
        if (idx === -1) return prev;

        const newCard = structuredClone(prev);
        callback(newCard.lines[idx]);

        return newCard;
      });
    },
    []
  );

  const saveBadge = useCallback(
    (lineNumber: number, badge: Omit<Badge, "position">, original?: Badge) => {
      setCard((prev) => {
        const target = prev.lines.find(
          (line) => line.lineNumber === lineNumber
        );
        const source =
          original && prev.lines.find((line) => line.badges.includes(original));
        if (!target || (original && !source)) return prev;

        const lines = prev.lines.map((line) => {
          if (line === target) {
            const badges = [...line.badges];
            const position =
              original && source === target ? original.position : badges.length;
            badges[position] = { ...badge, position };
            return { ...line, badges };
          }
          if (line !== source) return line;
          return {
            ...line,
            badges: line.badges
              .filter((item) => item !== original)
              .map((item, position) => ({ ...item, position })),
          };
        });
        return { ...prev, lines };
      });
    },
    []
  );

  /**
   * Removes a badge in the specified line at the specified position.
   */
  const removeBadge = useCallback(
    (lineNumber: number, position: number) => {
      updateLine(lineNumber, (line) => {
        const { badges } = line;

        // remove the old badge
        const idx = badges.map((x) => x.position).indexOf(position);
        if (idx !== -1) badges.splice(idx, 1);

        // rearrange the positions
        badges.forEach((badge, i) => (badge.position = i));
      });
    },
    [updateLine]
  );

  /**
   * Inserts a new badge in the specified line at a specified position.
   * This function also removes the old badge from the array.
   */
  const insertBadge = useCallback(
    (lineNumber: number, position: number, bdt: BadgeDataTransfer) => {
      // If the grabbed badge is in the left side of the new position,
      // we need to decrement the position by one,
      // because we grabbed (technically removed) one from the new position's left side.
      if (position > bdt.badge.position) position--;

      updateLine(lineNumber, (line) => {
        const { badges } = line;

        // remove the old badge
        const idx = badges.map((x) => x.position).indexOf(bdt.badge.position);
        if (idx !== -1) badges.splice(idx, 1);

        // insert the new badge
        badges.splice(position, 0, bdt.badge);
        badges.forEach((badge, i) => (badge.position = i));
      });
    },
    [updateLine]
  );

  /**
   * Resets the card by setting it to it's initial state.
   */
  const resetCard = useCallback(() => {
    goToPageFirst();
    setCard(structuredClone(INITIAL_CARD));
    activateLocalCard("");

    try {
      writeCardCollection(savedCards);
    } catch {
      // The in-memory card can still be reset when storage is unavailable.
    }
  }, [activateLocalCard, goToPageFirst, savedCards]);

  const persistCards = (entries: SavedCardEntry[], name: string) => {
    entries.sort((a, b) => a.name.localeCompare(b.name));
    try {
      writeCardCollection(entries, name);
      setSavedCards(entries);
      activateLocalCard(name);
      return true;
    } catch {
      return false;
    }
  };

  const saveCard = (name: string) => {
    const normalizedName = name.trim().slice(0, 40);
    if (!normalizedName) return false;

    const entry: SavedCardEntry = {
      name: normalizedName,
      card: structuredClone(card),
      updatedAt: new Date().toISOString(),
    };
    const nextCards = [
      ...savedCards.filter((saved) => saved.name !== normalizedName),
      entry,
    ];
    return persistCards(nextCards, normalizedName);
  };

  const renameCard = (name: string) => {
    const nextName = name.trim().slice(0, 40);
    const source = savedCards.find((entry) => entry.name === activeLocalName);
    if (
      !source ||
      !nextName ||
      savedCards.some((entry) => entry.name === nextName)
    ) {
      return false;
    }
    // Rename the saved snapshot, leaving unsaved edits in the editor.
    return persistCards(
      savedCards.map((entry) =>
        entry === source
          ? { ...entry, name: nextName, updatedAt: new Date().toISOString() }
          : entry
      ),
      nextName
    );
  };

  const localCards = savedCards.map((entry) => ({
    ...entry,
    id: "local:" + entry.name,
  }));
  const choices = [...cardPresets, ...localCards];
  const loadCard = (id = selectedCardId) => {
    const selected = choices.find((item) => item.id === id);
    if (!selected) return;

    let name = selected.name;
    if (id.startsWith("local:")) {
      activateLocalCard(name);
      try {
        writeCardCollection(savedCards, name);
      } catch {
        // Loading an existing card still works if storage becomes read-only.
      }
    } else {
      // A preset is a copy. Never silently replace a previously saved version.
      for (let n = 2; savedCards.some((entry) => entry.name === name); n++) {
        name = selected.name + " (" + n + ")";
      }
      setActiveLocalName("");
      setCardName(name);
      setSelectedCardId(id);
    }
    setCard(structuredClone(selected.card));
    setGrabbedBadge(undefined);
    if (isFirstPage) nextPage();
  };

  return (
    <MultistepContext.Provider
      value={{
        isFirstPage,
        isLastPage,
        currentPage,
        currentPageIndex,
        previousPage,
        nextPage,
        totalPages,
        card,
        updateCard,
        saveBadge,
        removeBadge,
        grabbedBadge,
        setGrabbedBadge,
        insertBadge,
        localCards,
        activeLocalName,
        selectedCard: choices.find((item) => item.id === selectedCardId)?.card,
        cardName,
        setCardName,
        selectedCardId,
        setSelectedCardId,
        saveCard,
        renameCard,
        loadCard,
        resetCard,
      }}
    >
      {children}
    </MultistepContext.Provider>
  );
};
