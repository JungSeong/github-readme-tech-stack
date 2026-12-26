import CodeWrapper from "@/components/form/CodeWrapper";
import FormWrapper from "@/components/form/FormWrapper";
import Button from "@/components/ui/Button";
import CodeBlock from "@/components/ui/CodeBlock";
import { useCardPreview } from "@/hooks/useCardPreview";
import { useCardUrl } from "@/hooks/useCardUrl";
import { useMultistepContext } from "@/hooks/useMultistepContext";
import { useEffect, useState } from "react";
import { FiDownload } from "react-icons/fi";

type ExportResult = {
  fileName: string;
  outputPath?: string;
  url: string;
};

const PageSeven = () => {
  const { card, cardName } = useMultistepContext();
  const url = useCardUrl();
  const preview = useCardPreview(card);
  const [exportResult, setExportResult] = useState<ExportResult | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const subtitleDescription = Array.from(
    new Set(card.lines.map((line) => line.subtitle.trim()).filter(Boolean))
  ).join(", ");
  const cardDescription =
    subtitleDescription.length > 0
      ? `${card.title}: ${subtitleDescription}`
      : card.title;
  const outputUrl = exportResult?.url ?? url;
  const isLocalOutput = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i.test(
    outputUrl
  );

  useEffect(() => {
    setExportResult(null);
    setExportError(null);
  }, [card, cardName]);

  const exportCard = async () => {
    setIsExporting(true);
    setExportError(null);

    try {
      const response = await fetch("/api/cards/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileName: cardName || card.title, card }),
      });
      if (!response.ok) {
        const { error } = await response.json();
        throw new Error(error ?? "Unable to export card.");
      }

      const fileName = response.headers
        .get("Content-Disposition")
        ?.match(/filename="([^"]+)"/)?.[1];
      if (fileName) {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(await response.blob());
        link.download = fileName;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        setExportResult({ fileName, url: `./${fileName}` });
      } else {
        setExportResult(await response.json());
      }
    } catch (error) {
      setExportError(
        error instanceof Error ? error.message : "Unable to export card."
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <FormWrapper title="Your Card" className="items-center px-6">
      <div className="flex min-h-28 w-full items-center justify-center py-2">
        {preview.isLoading && (
          <span className="text-sm text-gh-text-secondary">
            Rendering card...
          </span>
        )}

        {preview.error && (
          <span className="text-sm text-gh-red-active" role="alert">
            {preview.error}
          </span>
        )}

        {preview.url && !preview.isLoading && (
          <img
            className="max-w-full select-none"
            src={preview.url}
            alt={cardDescription}
          />
        )}
      </div>

      <Button
        onClick={exportCard}
        disabled={isExporting || preview.isLoading || Boolean(preview.error)}
        variant="secondary"
        size="small"
        icon={<FiDownload />}
      >
        {isExporting ? "Exporting..." : "Export SVG"}
      </Button>

      {isLocalOutput && (
        <span className="text-sm text-gh-text-secondary">
          GitHub cannot access localhost. Select Export SVG to use this card in
          your README.
        </span>
      )}

      {exportResult && (
        <span
          className="break-all text-sm text-gh-text-secondary"
          role="status"
        >
          {exportResult.outputPath
            ? `Exported to ${exportResult.outputPath}. Publish the file to use the link below.`
            : `Upload ${exportResult.fileName} alongside README.md in your repository, then use the Markdown or HTML below.`}
        </span>
      )}

      {exportError && (
        <span className="text-sm text-gh-red-active" role="alert">
          {exportError}
        </span>
      )}

      <CodeWrapper
        title={exportResult && !exportResult.outputPath ? "File path" : "URL"}
      >
        <CodeBlock language="xml" code={outputUrl} />
      </CodeWrapper>

      <CodeWrapper title="Markdown">
        <CodeBlock
          language="xml"
          code={`![${cardDescription}](${outputUrl})`}
        />
      </CodeWrapper>

      <CodeWrapper title="HTML">
        <CodeBlock
          language="xml"
          code={`<img src="${outputUrl}" alt="${cardDescription}" />`}
        />
      </CodeWrapper>
    </FormWrapper>
  );
};

export default PageSeven;
