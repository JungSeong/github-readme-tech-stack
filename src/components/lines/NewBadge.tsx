import SvgInput from "@/components/lines/SvgInput";
import Upload from "@/components/lines/Upload";
import PresetBadgeSearch, {
  BadgePreset,
} from "@/components/lines/PresetBadgeSearch";
import Button from "@/components/ui/Button";
import ColorInput from "@/components/ui/ColorInput";
import Input from "@/components/ui/Input";
import InputWrapper from "@/components/ui/InputWrapper";
import PopupContainer from "@/components/ui/PopupContainer";
import Select from "@/components/ui/Select";
import { recolorSvg, svgToDataUrl } from "@/lib/utils/svg-color";
import { Badge } from "@/types";
import { useCallback, useEffect, useState } from "react";
import { GoPlus } from "react-icons/go";

const ICON_REGEX = /^[a-zA-Z0-9-_. ]{1,32}$/;
const HEX_COLOR_REGEX = /^#[a-fA-F0-9]{6}$/;

type SvgFile = {
  name: string;
  source: string;
  id?: string;
  embedded?: boolean;
};

type Props = {
  initialLineNumber: number;
  subtitleOptions: Array<{ lineNumber: number; label: string }>;
  editing?: Badge;
  onCancel: () => void;
  onSave: (lineNumber: number, badge: Omit<Badge, "position">) => void;
};

const NewBadge = ({
  initialLineNumber,
  subtitleOptions,
  editing,
  onCancel,
  onSave,
}: Props) => {
  const [targetLineNumber, setTargetLineNumber] = useState(initialLineNumber);
  const [presetSearch, setPresetSearch] = useState("");
  const [icon, setIcon] = useState(
    editing?.icon.startsWith("data:image") ? "" : editing?.icon ?? ""
  );
  const [label, setLabel] = useState(editing?.label ?? "");
  const [color, setColor] = useState(editing?.color ?? "");

  const [isPopupActive, setIsPopupActive] = useState(false);
  const [file, setFile] = useState<SvgFile | null>(null);
  const [isLoading, setIsLoading] = useState(
    !!editing?.icon.startsWith("data:image")
  );
  const [useOriginalColors, setUseOriginalColors] = useState(
    !editing || editing.color === "auto"
  );
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!editing?.icon.startsWith("data:image")) return;
    const controller = new AbortController();
    const { signal } = controller;

    const loadSvg = async () => {
      if (editing.customIconId) {
        const response = await fetch(
          `/api/custom-icons?id=${encodeURIComponent(editing.customIconId)}`,
          { signal }
        );
        if (response.ok) {
          const { id, sourceFile, svg } = await response.json();
          setFile({ id, name: sourceFile, source: svg });
          return;
        }
        if (response.status !== 404) throw new Error();
      }

      // Older saved cards can contain only the rendered SVG.
      const source = await (await fetch(editing.icon, { signal })).text();
      setFile({ name: "Embedded SVG", source, embedded: true });
    };

    loadSvg()
      .catch(() => {
        if (!signal.aborted)
          setSaveError("Unable to load the SVG. Cancel and try again.");
      })
      .finally(() => {
        if (!signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [editing]);

  const uploadFile = useCallback(async (file: File) => {
    try {
      const source = await file.text();

      setFile({ name: file.name, source });
      setUseOriginalColors(true);
      setColor("auto");
      setIcon("");
      setSaveError(null);
    } catch {
      setSaveError("The selected file is not a valid SVG.");
    }
  }, []);

  const handleOriginalColorsChange = (checked: boolean) => {
    setUseOriginalColors(checked);
    setColor(checked ? "auto" : "#58A6FF");
  };

  const handleBtnClick = useCallback(async () => {
    setIsSaving(true);
    setSaveError(null);

    try {
      let badgeIcon = icon;
      if (file) {
        const keepImage =
          editing && (file.id || file.embedded) && color === editing.color;
        badgeIcon = keepImage
          ? editing.icon
          : svgToDataUrl(
              useOriginalColors ? file.source : recolorSvg(file.source, color)
            );
      }
      let customIconId = file?.embedded ? editing?.customIconId : undefined;
      if (file && !file.embedded) {
        const response = await fetch("/api/custom-icons", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...(file.id
              ? { id: file.id }
              : { sourceFile: file.name, svg: file.source }),
            label,
            color,
            colorMode: useOriginalColors ? "original" : "custom",
          }),
        });

        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error ?? "Unable to save the custom icon.");
        }
        customIconId = result.id;
      }

      onSave(targetLineNumber, {
        color,
        icon: badgeIcon,
        label,
        customIconId,
      });

      if (editing) return;
      setFile(null);
      setUseOriginalColors(true);
      setPresetSearch("");
      setColor("");
      setIcon("");
      setLabel("");
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : "Unable to save the custom icon."
      );
    } finally {
      setIsSaving(false);
    }
  }, [
    color,
    file,
    icon,
    label,
    onSave,
    editing,
    targetLineNumber,
    useOriginalColors,
  ]);

  const handlePresetSelect = useCallback((preset: BadgePreset) => {
    setFile(null);
    setUseOriginalColors(true);
    setSaveError(null);
    setIcon(preset.value);
    setLabel(preset.label);
    setColor(preset.color);
  }, []);

  if (isLoading) {
    return (
      <span role="status" className="text-sm text-gh-text-secondary">
        Loading SVG...
      </span>
    );
  }

  return (
    <fieldset className="flex flex-col gap-3" disabled={isSaving}>
      {editing && (
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-sm font-semibold text-gh-blue">
            Editing{" "}
            {editing.label ||
              (editing.icon.startsWith("data:image")
                ? "Custom SVG"
                : editing.icon)}
          </span>
          <Button size="small" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      )}
      {file?.embedded && (
        <p className="text-sm text-gh-text-secondary">
          Original file unavailable. Changes apply to the SVG in this card only.
        </p>
      )}
      <PopupContainer
        onCloseBtnClick={() => setIsPopupActive(false)}
        isOpen={isPopupActive}
      >
        <Upload
          file={file}
          onPopupCloseBtnClick={() => setIsPopupActive(false)}
          onFileUpload={uploadFile}
          onIconClear={() => {
            setIcon("");
            setFile(null);
            setUseOriginalColors(true);
            setColor("");
            setSaveError(null);
          }}
        />
      </PopupContainer>

      <InputWrapper description="Search all Simple Icons badges">
        <PresetBadgeSearch
          value={presetSearch}
          onValueChange={setPresetSearch}
          onSelect={handlePresetSelect}
        />
      </InputWrapper>

      <InputWrapper description="The Subtitle section for this badge">
        <Select
          label="Place Under"
          value={{
            value: targetLineNumber.toString(),
            label:
              subtitleOptions.find(
                (option) => option.lineNumber === targetLineNumber
              )?.label ?? subtitleOptions[0].label,
          }}
          options={subtitleOptions.map((option) => ({
            value: option.lineNumber.toString(),
            label: option.label,
          }))}
          onSelect={(option) => setTargetLineNumber(Number(option.value))}
          className="w-full"
        />
      </InputWrapper>

      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
        <InputWrapper description="The icon in the badge">
          <SvgInput
            aria-label="Badge icon"
            value={file !== null ? file.name : icon}
            disabled={file !== null}
            onBtnClick={() => setIsPopupActive(true)}
            onChange={(e) => setIcon(e.target.value)}
            placeholder="react"
          />
        </InputWrapper>

        <InputWrapper description="The label shown on the badge">
          <Input
            label="Badge label"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="react"
          />
        </InputWrapper>

        <InputWrapper description="The color of the icon">
          <div className="flex flex-col gap-2">
            <ColorInput
              aria-label="Badge color"
              formNoValidate
              disabled={file !== null && useOriginalColors}
              value={color}
              onChange={(e) => setColor(e.target.value)}
              onColorChange={setColor}
              placeholder={
                file !== null && useOriginalColors ? "Original" : "#58a6ff"
              }
              canBeAuto={file === null}
            />

            {file !== null && (
              <label className="flex w-fit select-none items-center gap-2 text-sm text-gh-text-secondary">
                <input
                  type="checkbox"
                  checked={useOriginalColors}
                  onChange={(event) =>
                    handleOriginalColorsChange(event.target.checked)
                  }
                  className="h-4 w-4 accent-gh-blue"
                />
                {file.embedded
                  ? "Keep embedded SVG colors"
                  : "Keep original SVG colors"}
              </label>
            )}
          </div>
        </InputWrapper>

        <Button
          disabled={
            isSaving ||
            !(
              (HEX_COLOR_REGEX.test(color) ||
                (color.toLowerCase() === "auto" &&
                  (file === null || useOriginalColors))) &&
              (file !== null || ICON_REGEX.test(icon))
            )
          }
          aria-label={editing ? "Update Badge" : "Add Badge"}
          icon={editing ? undefined : <GoPlus />}
          variant="success"
          size="small"
          className="h-[30.67px]"
          onClick={handleBtnClick}
        >
          {editing ? "Update Badge" : undefined}
        </Button>
      </div>

      {saveError !== null && (
        <div role="alert" className="text-sm text-gh-red-active">
          {saveError}
        </div>
      )}
    </fieldset>
  );
};

export default NewBadge;
