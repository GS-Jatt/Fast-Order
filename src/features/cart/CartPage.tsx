import styled from "styled-components";
import { LuArrowLeft } from "react-icons/lu";
import { BackLink } from "../../ui/BackLink";
import { Bill } from "./Bill";

const Page = styled.div`
  max-width: 36rem;
  margin: 0 auto;
`;

export default function CartPage() {
  return (
    <Page>
      <BackLink to="/">
        <LuArrowLeft size={18} aria-hidden /> Menu
      </BackLink>
      <Bill headingLevel={1} />
    </Page>
  );
}
