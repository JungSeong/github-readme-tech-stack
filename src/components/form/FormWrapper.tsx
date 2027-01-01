import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { cardPresets } from "@/const/card-presets";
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
import { FiEdit2, FiFolder, FiSave } from "react-icons/fi";

interface Props extends FormHTMLAttributes<HTMLFormElement> {
  title: string;
  children?: ReactNode;
}

const FormWrapper = ({ title, children, className, ...rest }: Props) => {
  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saved" | "error" | "renamed" | "renameError"
  >("idle");
  const {
    isFirstPage,
    isLastPage,
    currentPageIndex,
    previousPage,
    nextPage,
    totalPages,
    card,
    localCards,
    activeLocalName,
    cardName,
    setCardName,
    selectedCardId,
    setSelectedCardId,
    saveCard,
    renameCard,
    loadCard,
    resetCard,
  } = useMultistepContext();

  useEffect(() => setSaveStatus("idle"), [card]);

  const nextName = cardName.trim();
  const changingName = Boolean(
    activeLocalName &&
      nextName &&
      nextName !== activeLocalName &&
      selectedCardId === "local:" + activeLocalName
  );
  const duplicate =
    changingName && localCards.some(({ name }) => name === nextName);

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
          onClick={() =>
            setSaveStatus(renameCard(nextName) ? "renamed" : "renameError")
          }
          disabled={!changingName || duplicate}
          title={
            activeLocalName
              ? "Change the name of the loaded card"
              : "Save or load a local card first"
          }
          variant="secondary"
          size="small"
          icon={<FiEdit2 />}
        >
          {saveStatus === "renamed" ? "Renamed" : "Rename"}
        </Button>

        <Input
          label="Card name"
          placeholder="Card name"
          maxLength={40}
          value={cardName}
          onChange={(event) => {
            setCardName(event.target.value);
            setSaveStatus("idle");
          }}
          className="w-36"
        />

        <Button
          disabled={!nextName}
          onClick={() => setSaveStatus(saveCard(cardName) ? "saved" : "error")}
          variant="secondary"
          size="small"
          icon={<FiSave />}
        >
          {saveButtonLabel}
        </Button>

        <select
          aria-label="Saved Cards"
          value={selectedCardId}
          onChange={(event) => {
            setSelectedCardId(event.target.value);
            setSaveStatus("idle");
          }}
          className="w-48 max-w-full rounded-md border border-gh-border bg-gh-gray px-2 py-1 text-sm text-gh-text focus:border-gh-blue"
        >
          <option value="">Saved Cards</option>
          <optgroup label="JungSeong">
            {cardPresets.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </optgroup>
          {localCards.length > 0 && (
            <optgroup label="This browser">
              {localCards.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </optgroup>
          )}
        </select>

        <Button
          onClick={() => loadCard()}
          disabled={!selectedCardId}
          variant="secondary"
          size="small"
          icon={<FiFolder />}
        >
          Load Card
        </Button>

        {duplicate && (
          <p role="alert" className="w-full text-sm text-gh-red-active">
            This name is taken. Choose another name to rename, or use Save Card
            to overwrite it.
          </p>
        )}
        {saveStatus === "renameError" && (
          <p role="alert" className="w-full text-sm text-gh-red-active">
            Could not rename the card in browser storage.
          </p>
        )}
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-gh-border px-4 py-2">
        <Button
          onClick={resetCard}
          variant="danger"
          size="small"
          icon={<CgErase />}
        >
          Reset
        </Button>
        <div className="flex items-center gap-2">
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
