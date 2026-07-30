import FormWrapper from "@/components/form/FormWrapper";
import Flex from "@/components/layout/Flex";
import Input from "@/components/ui/Input";
import InputWrapper from "@/components/ui/InputWrapper";
import Select from "@/components/ui/Select";
import { useMultistepContext } from "@/hooks/useMultistepContext";

const PageFive = () => {
  const { card, updateCard } = useMultistepContext();

  return (
    <FormWrapper title="Layout">
      <Flex>
        <InputWrapper label="Badges Align">
          <Select
            label="Badges Align"
            value={{ value: card.align, label: card.align }}
            onSelect={(val) => updateCard({ align: val.value })}
            options={[
              { label: "left", value: "left" },
              { label: "center", value: "center" },
              { label: "right", value: "right" },
            ]}
          />
        </InputWrapper>

      </Flex>

      <Flex>
        <InputWrapper
          label="Gap"
          description="The gap between the badges."
          htmlFor="gap"
        >
          <Input
            id="gap"
            type="number"
            min={0}
            max={32}
            value={card.gap}
            onChange={(e) => updateCard({ gap: e.target.valueAsNumber })}
          />
        </InputWrapper>

        <InputWrapper
          label="Line height"
          description="The gap between Subtitle sections."
          htmlFor="line-height"
        >
          <Input
            id="line-height"
            type="number"
            min={0}
            max={32}
            value={card.lineHeight}
            onChange={(e) => updateCard({ lineHeight: e.target.valueAsNumber })}
          />
        </InputWrapper>
      </Flex>
    </FormWrapper>
  );
};

export default PageFive;
