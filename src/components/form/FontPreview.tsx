import { getThemeByName } from "@/const/themes";
import { useCardPreview } from "@/hooks/useCardPreview";
import { fontFamilyName, titleWeight } from "@/lib/card/typography";
import { Card } from "@/types";

const FontPreview = ({ card }: { card: Card }) => {
  const preview = useCardPreview(card, 180);
  const family = fontFamilyName(card.fontFamily);
  const isBlog = Boolean(getThemeByName(card.theme).inventory);
  const fallback = isBlog
    ? "Arial, sans-serif"
    : "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";

  return (
    <section
      aria-label="Font preview"
      className="grid overflow-hidden rounded-md border border-gh-border bg-gh-bg-dark sm:grid-cols-[3fr_2fr]"
    >
      <div
        className="flex min-h-32 min-w-0 items-center justify-center p-3"
        aria-busy={preview.isLoading}
      >
        {preview.url ? (
          <img
            src={preview.url}
            alt={`Card preview for ${card.title}`}
            className="max-h-64 max-w-full"
          />
        ) : (
          <span className="text-sm text-gh-text-secondary" role="status">
            {preview.error ?? "Rendering card..."}
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-col justify-center gap-2 border-t border-gh-border bg-gh-bg-secondary px-4 py-3 sm:border-l sm:border-t-0">
        <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-sm">
          <span className="break-words font-semibold text-gh-blue-active">
            {family}
          </span>
          <span className="text-gh-text-secondary">
            {card.fontSize || 18} px
          </span>
        </div>
        <div
          className="break-words leading-tight text-gh-text"
          style={{
            fontFamily: `'${family}', ${fallback}`,
            fontSize: card.fontSize || 18,
            fontWeight: titleWeight(card.fontWeight),
          }}
        >
          <p>{card.title.trim() || "Tech Stack"}</p>
          <p lang="ko">로봇과 인공지능</p>
          <p>Aa Bb 0123456789</p>
        </div>
        <p className="text-xs text-gh-text-secondary">
          {isBlog
            ? "Title only. Pixel labels keep their original font."
            : "Applies to the title and subtitles."}
        </p>
      </div>
    </section>
  );
};

export default FontPreview;
