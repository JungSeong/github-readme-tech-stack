import FormWrapper from "@/components/form/FormWrapper";
import Button from "@/components/ui/Button";
import P from "@/components/ui/P";
import { useMultistepContext } from "@/hooks/useMultistepContext";
import profileCard from "../../../data/jungseong-card.json";

const PageOne = () => {
  const {
    updateCard,
    savedCardNames,
    setCardName,
    setSelectedSavedCardName,
    nextPage,
  } = useMultistepContext();

  const loadProfileCard = () => {
    updateCard(structuredClone(profileCard));
    setSelectedSavedCardName("");
    setCardName(
      savedCardNames.includes(profileCard.title) ? "" : profileCard.title
    );
    nextPage();
  };

  return (
    <FormWrapper
      title="Welcome to github-readme-tech-stack!"
      className="items-center"
    >
      <img
        width={750}
        height={235}
        src="https://raw.githubusercontent.com/JungSeong/JungSeong/d6f22e6e0afeb6ea90e65afdc4bc026057699cb2/tech-stack.svg"
        alt="JungSeong's Tech Stack with Hardware and Software badges"
      />

      <P className="text-center">
        Load a copy of this profile card to edit it, or choose Next to continue
        with your current card.
      </P>
      <Button onClick={loadProfileCard}>Load JungSeong's Card</Button>
    </FormWrapper>
  );
};

export default PageOne;
