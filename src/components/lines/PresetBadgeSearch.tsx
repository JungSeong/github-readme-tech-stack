import Input from "@/components/ui/Input";
import { useOuterClick } from "@/hooks/useOuterClick";
import { cn } from "@/lib/utils/cn";
import { useEffect, useId, useState } from "react";

export type BadgePreset = {
  label: string;
  value: string;
  color: string;
};

type Props = {
  value: string;
  onValueChange: (value: string) => void;
  onSelect: (preset: BadgePreset) => void;
};

const PresetBadgeSearch = ({ value, onValueChange, onSelect }: Props) => {
  const resultListId = useId();
  const [isActive, setIsActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<BadgePreset[]>([]);
  const containerRef = useOuterClick<HTMLDivElement>(() => setIsActive(false));

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      setIsLoading(true);

      try {
        const response = await fetch(
          `/api/icons?q=${encodeURIComponent(value)}`,
          { signal: controller.signal }
        );

        if (!response.ok) throw new Error("Icon search failed");
        setResults(await response.json());
      } catch (error) {
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          setResults([]);
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }, 150);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [value]);

  return (
    <div ref={containerRef} className="relative w-full">
      <Input
        role="combobox"
        aria-expanded={isActive}
        aria-controls={resultListId}
        label="Search preset badges"
        placeholder="Search Simple Icons..."
        value={value}
        onFocus={() => setIsActive(true)}
        onChange={(event) => {
          onValueChange(event.target.value);
          setIsActive(true);
        }}
      />

      <div
        className={cn(
          "absolute left-0 top-9 z-50 w-full overflow-hidden rounded-md border border-gh-border bg-gh-bg-secondary shadow-popup transition-all duration-100",
          isActive
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        )}
      >
        <div className="border-b border-gh-border px-3 py-2 text-sm font-semibold text-gh-text">
          Preset Badges
        </div>

        <ul id={resultListId} className="max-h-52 overflow-y-auto">
          {isLoading ? (
            <li className="px-3 py-2 text-sm text-gh-text-secondary">
              Searching...
            </li>
          ) : results.length > 0 ? (
            results.map((preset) => (
              <li
                key={preset.value}
                className="border-t border-gh-border first:border-t-0"
              >
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm text-gh-text hover:bg-gh-blue focus:bg-gh-blue focus:outline-none"
                  onClick={() => {
                    onValueChange(preset.label);
                    onSelect(preset);
                    setIsActive(false);
                  }}
                >
                  <img
                    src={`https://cdn.simpleicons.org/${
                      preset.value
                    }/${preset.color.replace("#", "")}`}
                    alt=""
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0"
                  />
                  <span className="min-w-0 flex-1 truncate">
                    {preset.label}
                  </span>
                  <span
                    className="h-3 w-3 shrink-0 rounded-sm border border-gh-border"
                    style={{ backgroundColor: preset.color }}
                  />
                </button>
              </li>
            ))
          ) : (
            <li className="px-3 py-2 text-sm text-gh-text-secondary">
              No preset badges found.
            </li>
          )}
        </ul>
      </div>
    </div>
  );
};

export default PresetBadgeSearch;
