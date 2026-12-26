import FormWrapper from "@/components/form/FormWrapper";
import LineItem from "@/components/lines/LineItem";
import P from "@/components/ui/P";
import Quote from "@/components/ui/Quote";
import { useMultistepContext } from "@/hooks/useMultistepContext";
import { Badge } from "@/types";
import { useState } from "react";

const PageSix = () => {
  const { card } = useMultistepContext();
  const [editing, setEditing] = useState<Badge>();

  return (
    <FormWrapper title="Badges">
      <P>
        On this page you can customize the most important part of the card: the
        badges. You have already set the number of lines you want on the
        previous page.
      </P>

      <Quote variant="info">
        Click a badge to edit it below its row. Drag to rearrange or
        double-click to delete.
      </Quote>

      {card.lines.map((line) => (
        <LineItem
          key={line.lineNumber}
          line={line}
          editing={line.badges.find((badge) => badge === editing)}
          onEdit={setEditing}
        />
      ))}
    </FormWrapper>
  );
};

export default PageSix;
