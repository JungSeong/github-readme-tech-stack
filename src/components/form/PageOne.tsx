import FormWrapper from "@/components/form/FormWrapper";
import Button from "@/components/ui/Button";
import P from "@/components/ui/P";
import { cardPresets } from "@/const/card-presets";
import { useCardPreview } from "@/hooks/useCardPreview";
import { useMultistepContext } from "@/hooks/useMultistepContext";

const PageOne = () => {
  const { selectedCard, loadCard } = useMultistepContext();
  const card = selectedCard ?? cardPresets[0].card;
  const preview = useCardPreview(card);

  return (
    <FormWrapper
      title="Welcome to github-readme-tech-stack!"
      className="items-center py-4"
    >
      <div className="flex min-h-36 w-full items-center justify-center">
        {preview.isLoading ? (
          <P>Rendering card...</P>
        ) : preview.error ? (
          <span role="alert">{preview.error}</span>
        ) : (
          <img
            className="max-h-[50vh] max-w-full"
            src={preview.url}
            alt={`Preview of ${card.title}`}
          />
        )}
      </div>
      <P className="text-center">
        Choose a preview from Saved Cards and click Load Card to edit it. Choose
        Next to keep your current card.
      </P>
      {!selectedCard && (
        <Button onClick={() => loadCard("readme")}>
          Load JungSeong's Card
        </Button>
      )}
    </FormWrapper>
  );
};

export default PageOne;
