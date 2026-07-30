import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { useMultistepContext } from "@/hooks/useMultistepContext";
import { cn } from "@/lib/utils/cn";
import React, {
  FormHTMLAttributes,
  ReactNode,
  useEffect,
  useState,
} from "react";
import { AiOutlineSetting } from "react-icons/ai";
import { CgErase } from "react-icons/cg";
import { FiFolder, FiSave } from "react-icons/fi";

interface Props extends FormHTMLAttributes<HTMLFormElement> {
  title: string;
  children?: ReactNode;
}

const FormWrapper = ({ title, children, className, ...rest }: Props) => {
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved" | "error">(
    "idle"
  );
  const {
    isFirstPage,
    isLastPage,
    currentPageIndex,
    previousPage,
    nextPage,
    totalPages,
    card,
    savedCardNames,
    cardName,
    setCardName,
    selectedSavedCardName,
    setSelectedSavedCardName,
    saveCard,
    loadCard,
    resetCard,
  } = useMultistepContext();

  useEffect(() => setSaveStatus("idle"), [card]);

  const saveButtonLabel =
    saveStatus === "saved"
      ? "Saved"
      : saveStatus === "error"
      ? "Save Failed"
      : "Save Card";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        e.currentTarget.reportValidity();
        nextPage();
      }}
      className="h-full w-full rounded-md border border-gh-border shadow-card"
      {...rest}
    >
      <div className="flex select-none items-center gap-4 rounded-tl-md rounded-tr-md border-b border-gh-border bg-gh-bg-secondary px-4 py-3 leading-none">
        <AiOutlineSetting className="text-gh-text-secondary" />

        <h2 className="font-semibold text-gh-text">{title}</h2>

        <div className="ml-auto flex items-center gap-0.5 text-gh-text-secondary">
          <span className="text-gh-blue">#{currentPageIndex + 1}</span>
          <span>/</span>
          <span>{totalPages}</span>
        </div>
      </div>

      <div className={cn("flex w-full flex-col gap-2 px-4 py-2", className)}>
        {children}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-gh-border px-4 py-2">
        <Button
          onClick={resetCard}
          variant="danger"
          size="small"
          icon={<CgErase />}
        >
          Reset
        </Button>

        <Input
          label="Card name"
          placeholder="Card name"
          maxLength={40}
          value={cardName}
          onChange={(event) => {
            const nextName = event.target.value;
            setCardName(nextName);
            if (nextName !== selectedSavedCardName) {
              setSelectedSavedCardName("");
            }
          }}
          className="w-36"
        />

        <Button
          disabled={cardName.trim().length === 0}
          onClick={() => setSaveStatus(saveCard(cardName) ? "saved" : "error")}
          variant="secondary"
          size="small"
          icon={<FiSave />}
        >
          {saveButtonLabel}
        </Button>

        <Select
          label="Saved Cards"
          disabled={savedCardNames.length === 0}
          value={{
            value: selectedSavedCardName,
            label: selectedSavedCardName || "Saved Cards",
          }}
          options={savedCardNames.map((name) => ({ value: name, label: name }))}
          onSelect={(option) => {
            setSelectedSavedCardName(option.value);
            setCardName(option.value);
          }}
          className="w-40 text-sm"
        />

        <Button
          onClick={loadCard}
          disabled={!selectedSavedCardName}
          variant="secondary"
          size="small"
          icon={<FiFolder />}
        >
          Load Card
        </Button>

        <div className="ml-auto flex items-center gap-2">
          <Button
            onClick={previousPage}
            disabled={isFirstPage}
            variant="secondary"
            size="small"
          >
            Previous
          </Button>

          <Button
            type="submit"
            disabled={isLastPage}
            variant="success"
            size="small"
          >
            Next
          </Button>
        </div>
      </div>
    </form>
  );
};

export default FormWrapper;
