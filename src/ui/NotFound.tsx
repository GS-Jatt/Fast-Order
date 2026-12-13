import { LuUtensils } from "react-icons/lu";
import { Link } from "react-router-dom";
import { Button } from "./Button";
import { StateMessage } from "./StateMessage";

export default function NotFound({
  title = "This page isn't on the menu",
}: {
  title?: string;
}) {
  return (
    <StateMessage
      icon={<LuUtensils size={40} aria-hidden />}
      title={title}
      action={
        <Button as={Link} to="/">
          Back to the menu
        </Button>
      }
    >
      The link may be old, or the item was taken off the menu.
    </StateMessage>
  );
}
