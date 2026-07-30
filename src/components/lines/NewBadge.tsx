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
import { useCallback, useState } from "react";
import { GoPlus } from "react-icons/go";

const ICON_REGEX = /^[a-zA-Z0-9-_. ]{2,32}$/;
const HEX_COLOR_REGEX = /#[a-fA-F0-9]{6}$/;

type Props = {
  initialLineNumber: number;
  subtitleOptions: Array<{ lineNumber: number; label: string }>;
  onBadgeAdd: (
    lineNumber: number,
    badge: Omit<Badge, "position">
  ) => void;
};

const NewBadge = ({
  initialLineNumber,
  subtitleOptions,
  onBadgeAdd,
}: Props) => {
  const [targetLineNumber, setTargetLineNumber] = useState(initialLineNumber);
  const [presetSearch, setPresetSearch] = useState("");
  const [icon, setIcon] = useState<string>("");
  const [label, setLabel] = useState<string>("");
  const [color, setColor] = useState<string>("");

  const [isPopupActive, setIsPopupActive] = useState(false);
  const [file, setFile] = useState<null | File>(null);
  const [uploadedSvg, setUploadedSvg] = useState<string | null>(null);
  const [useOriginalColors, setUseOriginalColors] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const uploadFile = useCallback(
    async (file: File) => {
      try {
        const source = await file.text();

        setFile(file);
        setUploadedSvg(source);
        setUseOriginalColors(true);
        setColor("auto");
        setIcon(svgToDataUrl(source));
        setSaveError(null);
      } catch {
        setSaveError("The selected file is not a valid SVG.");
      }
    },
    []
  );

  const handleColorChange = useCallback(
    (nextColor: string) => {
      setColor(nextColor);

      if (
        uploadedSvg !== null &&
        !useOriginalColors &&
        HEX_COLOR_REGEX.test(nextColor)
      ) {
        setIcon(svgToDataUrl(recolorSvg(uploadedSvg, nextColor)));
      }
    },
    [uploadedSvg, useOriginalColors]
  );

  const handleOriginalColorsChange = useCallback(
    (checked: boolean) => {
      setUseOriginalColors(checked);

      if (uploadedSvg === null) return;

      if (checked) {
        setColor("auto");
        setIcon(svgToDataUrl(uploadedSvg));
        return;
      }

      const nextColor = HEX_COLOR_REGEX.test(color) ? color : "#58A6FF";
      setColor(nextColor);
      setIcon(svgToDataUrl(recolorSvg(uploadedSvg, nextColor)));
    },
    [color, uploadedSvg]
  );

  const handleBtnClick = useCallback(async () => {
    setIsSaving(true);
    setSaveError(null);

    try {
      if (file !== null && uploadedSvg !== null) {
        const response = await fetch("/api/custom-icons", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sourceFile: file.name,
            label,
            color,
            colorMode: useOriginalColors ? "original" : "custom",
            svg: uploadedSvg,
          }),
        });

        if (!response.ok) {
          const result = (await response.json()) as { error?: string };
          throw new Error(result.error ?? "Unable to save the custom icon.");
        }
      }

      onBadgeAdd(targetLineNumber, {
        color,
        icon,
        label,
      });

      setFile(null);
      setUploadedSvg(null);
      setUseOriginalColors(true);
      setPresetSearch("");
      setColor("");
      setIcon("");
      setLabel("");
    } catch (error) {
      setSaveError(
        error instanceof Error ? error.message : "Unable to save the custom icon."
      );
    } finally {
      setIsSaving(false);
    }
  }, [
    color,
    file,
    icon,
    label,
    onBadgeAdd,
    targetLineNumber,
    uploadedSvg,
    useOriginalColors,
  ]);

  const handlePresetSelect = useCallback((preset: BadgePreset) => {
    setFile(null);
    setUploadedSvg(null);
    setUseOriginalColors(true);
    setSaveError(null);
    setIcon(preset.value);
    setLabel(preset.label);
    setColor(preset.color);
  }, []);

  return (
    <fieldset className="flex flex-col gap-3">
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
            setUploadedSvg(null);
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
            value={file !== null ? file.name : icon}
            disabled={file !== null}
            onBtnClick={() => setIsPopupActive(true)}
            onChange={(e) => setIcon(e.target.value)}
            placeholder="react"
          />
        </InputWrapper>

        <InputWrapper description="The label shown on the badge">
          <Input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="react"
          />
        </InputWrapper>

        <InputWrapper description="The color of the icon">
          <div className="flex flex-col gap-2">
            <ColorInput
              formNoValidate
              disabled={file !== null && useOriginalColors}
              value={color}
              onChange={(e) => handleColorChange(e.target.value)}
              onColorChange={handleColorChange}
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
                Keep original SVG colors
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
          aria-label="Add Badge"
          icon={<GoPlus />}
          variant="success"
          size="small"
          className="h-[30.67px]"
          onClick={handleBtnClick}
        />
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
