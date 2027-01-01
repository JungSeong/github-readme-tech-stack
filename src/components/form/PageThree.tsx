import FormWrapper from "@/components/form/FormWrapper";
import FontPreview from "@/components/form/FontPreview";
import Flex from "@/components/layout/Flex";
import Input from "@/components/ui/Input";
import InputWrapper from "@/components/ui/InputWrapper";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import { useMultistepContext } from "@/hooks/useMultistepContext";
import { Line } from "@/types";
import { useState } from "react";
import { GoPlus } from "react-icons/go";
import { FiMinus, FiTrash2 } from "react-icons/fi";

const fontFamilies = [
  "Segoe UI",
  "Arial",
  "Calibri",
  "Consolas",
  "Courier New",
  "Georgia",
  "Impact",
  "Malgun Gothic",
  "Tahoma",
  "Times New Roman",
  "Trebuchet MS",
  "Verdana",
];

const FontFamilyPicker = () => {
  const { card, updateCard } = useMultistepContext();
  const [custom, setCustom] = useState(false);
  const isCustom = custom || !fontFamilies.includes(card.fontFamily);

  return (
    <InputWrapper
      label="Font Family"
      htmlFor="family"
      description="Missing fonts use the browser's fallback."
    >
      <div className="flex flex-col gap-1">
        <select
          id="family"
          value={isCustom ? "" : card.fontFamily}
          onChange={(event) => {
            const fontFamily = event.target.value;
            setCustom(!fontFamily);
            if (fontFamily) updateCard({ fontFamily });
          }}
          className="w-full rounded-md border border-gh-border bg-gh-gray px-3 py-1.5 text-gh-text focus:border-gh-blue"
        >
          {fontFamilies.map((name) => (
            <option key={name} value={name} style={{ fontFamily: name }}>
              {name}
            </option>
          ))}
          <option value="">Custom font…</option>
        </select>
        {isCustom && (
          <Input
            label="Custom font family"
            placeholder="Enter an installed font name"
            maxLength={64}
            value={card.fontFamily}
            onChange={(event) => updateCard({ fontFamily: event.target.value })}
          />
        )}
      </div>
    </InputWrapper>
  );
};

const groupLines = (lines: Line[]) =>
  Array.from(
    lines.reduce((groups, line) => {
      const group = groups.get(line.subtitleId) ?? [];
      group.push(line);
      groups.set(line.subtitleId, group);
      return groups;
    }, new Map<number, Line[]>())
  ).map(([, lines]) =>
    lines.sort((a, b) => a.sectionLineNumber - b.sectionLineNumber)
  );

const normalizeGroups = (groups: Line[][]): Line[] => {
  let lineNumber = 1;

  return groups.flatMap((group, sectionIndex) => {
    const subtitle = group[0]?.subtitle ?? "";

    return group.map((line, rowIndex) => ({
      ...line,
      lineNumber: lineNumber++,
      subtitleId: sectionIndex + 1,
      sectionLineNumber: rowIndex + 1,
      subtitle,
    }));
  });
};

const PageThree = () => {
  const { card, updateCard, selectedCardId } = useMultistepContext();
  const sections = groupLines(card.lines);

  const updateSubtitle = (subtitleId: number, subtitle: string) => {
    updateCard({
      lines: card.lines.map((line) =>
        line.subtitleId === subtitleId ? { ...line, subtitle } : line
      ),
    });
  };

  const addSubtitle = () => {
    updateCard({
      lines: normalizeGroups([
        ...sections,
        [
          {
            lineNumber: 0,
            subtitleId: sections.length + 1,
            sectionLineNumber: 1,
            subtitle: "",
            badges: [],
          },
        ],
      ]),
    });
  };

  const removeSubtitle = (subtitleId: number) => {
    updateCard({
      lines: normalizeGroups(
        sections.filter((group) => group[0].subtitleId !== subtitleId)
      ),
    });
  };

  const updateIconRows = (subtitleId: number, count: number) => {
    const nextGroups = sections.map((group) => {
      if (group[0].subtitleId !== subtitleId) return group;

      if (count > group.length) {
        return [
          ...group,
          ...Array.from({ length: count - group.length }, (_, index) => ({
            lineNumber: 0,
            subtitleId,
            sectionLineNumber: group.length + index + 1,
            subtitle: group[0].subtitle,
            badges: [],
          })),
        ];
      }

      const kept = group.slice(0, count);
      const movedBadges = group.slice(count).flatMap((line) => line.badges);
      const lastLine = kept[kept.length - 1];

      kept[kept.length - 1] = {
        ...lastLine,
        badges: [...lastLine.badges, ...movedBadges].map((badge, position) => ({
          ...badge,
          position,
        })),
      };

      return kept;
    });

    updateCard({ lines: normalizeGroups(nextGroups) });
  };

  return (
    <FormWrapper title="Title">
      <Flex className="flex-col sm:flex-row">
        <InputWrapper label="Main Title" htmlFor="title">
          <Input
            id="title"
            required
            placeholder="Main Title"
            value={card.title}
            onChange={(e) => updateCard({ title: e.target.value })}
          />
        </InputWrapper>
      </Flex>

      <div className="flex flex-col gap-2 border-t border-gh-border pt-2">
        {sections.map((section, index) => {
          const firstLine = section[0];

          return (
            <div key={firstLine.subtitleId} className="flex items-end gap-2">
              <InputWrapper
                label={`Subtitle ${index + 1}`}
                htmlFor={`subtitle-${firstLine.subtitleId}`}
              >
                <Input
                  id={`subtitle-${firstLine.subtitleId}`}
                  required
                  placeholder={index === 0 ? "Hardware" : "Software"}
                  value={firstLine.subtitle}
                  onChange={(event) =>
                    updateSubtitle(firstLine.subtitleId, event.target.value)
                  }
                />
              </InputWrapper>

              <InputWrapper label="Icon Rows">
                <div className="flex h-[30.67px] w-28 items-stretch">
                  <Button
                    aria-label={`Decrease icon rows for Subtitle ${index + 1}`}
                    icon={<FiMinus />}
                    variant="secondary"
                    size="small"
                    className="rounded-br-none rounded-tr-none px-2"
                    disabled={section.length <= 1}
                    onClick={() =>
                      updateIconRows(firstLine.subtitleId, section.length - 1)
                    }
                  />

                  <output
                    aria-label={`Icon rows for Subtitle ${index + 1}`}
                    className="flex min-w-10 flex-1 items-center justify-center border-y border-gh-border bg-gh-bg-dark text-sm text-gh-text"
                  >
                    {section.length}
                  </output>

                  <Button
                    aria-label={`Increase icon rows for Subtitle ${index + 1}`}
                    icon={<GoPlus />}
                    variant="secondary"
                    size="small"
                    className="rounded-bl-none rounded-tl-none px-2"
                    disabled={section.length >= 4}
                    onClick={() =>
                      updateIconRows(firstLine.subtitleId, section.length + 1)
                    }
                  />
                </div>
              </InputWrapper>

              <Button
                aria-label={`Remove Subtitle ${index + 1}`}
                icon={<FiTrash2 />}
                variant="danger"
                size="small"
                className="h-[30.67px] shrink-0"
                disabled={sections.length === 1}
                onClick={() => removeSubtitle(firstLine.subtitleId)}
              />
            </div>
          );
        })}

        <Button
          icon={<GoPlus />}
          variant="secondary"
          size="small"
          onClick={addSubtitle}
          disabled={sections.length >= 6}
        >
          Add Subtitle
        </Button>
      </div>

      <Flex className="flex-col sm:flex-row">
        <FontFamilyPicker key={selectedCardId} />

        <InputWrapper label="Font Weight">
          <Select
            value={{ value: card.fontWeight, label: card.fontWeight }}
            onSelect={(val) => updateCard({ fontWeight: val.value })}
            label="Font Weight"
            options={[
              { label: "thin", value: "thin" },
              { label: "normal", value: "normal" },
              { label: "semibold", value: "semibold" },
              { label: "bold", value: "bold" },
            ]}
          />
        </InputWrapper>
      </Flex>

      <FontPreview card={card} />

      <Flex className="flex-col sm:flex-row">
        <InputWrapper label="Main Title Align">
          <Select
            value={{ value: card.titleAlign, label: card.titleAlign }}
            onSelect={(val) => updateCard({ titleAlign: val.value })}
            label="Main Title Align"
            options={[
              { label: "left", value: "left" },
              { label: "center", value: "center" },
              { label: "right", value: "right" },
            ]}
          />
        </InputWrapper>

        <InputWrapper label="Subtitle Align">
          <Select
            value={{
              value: card.subtitleAlign,
              label: card.subtitleAlign,
            }}
            onSelect={(val) => updateCard({ subtitleAlign: val.value })}
            label="Subtitle Align"
            options={[
              { label: "left", value: "left" },
              { label: "center", value: "center" },
              { label: "right", value: "right" },
            ]}
          />
        </InputWrapper>

        <InputWrapper label="Main Title Size" htmlFor="font-size">
          <Input
            id="font-size"
            type="number"
            required
            min={8}
            max={48}
            placeholder="Font Size"
            value={card.fontSize}
            className="appearance-none"
            onChange={(e) => updateCard({ fontSize: e.target.valueAsNumber })}
          />
        </InputWrapper>

        <InputWrapper label="Subtitle Size" htmlFor="subtitle-font-size">
          <Input
            id="subtitle-font-size"
            type="number"
            required
            min={8}
            max={24}
            placeholder="Subtitle Size"
            value={card.subtitleFontSize}
            className="appearance-none"
            onChange={(e) =>
              updateCard({ subtitleFontSize: e.target.valueAsNumber })
            }
          />
        </InputWrapper>
      </Flex>
    </FormWrapper>
  );
};

export default PageThree;
