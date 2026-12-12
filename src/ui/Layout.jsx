import { Outlet, useMatches } from "react-router-dom";
import { useSelector } from "react-redux";
import styled from "styled-components";
import Header from "./Header";
import TabBar from "./TabBar";
import Footer from "./Footer";
import { selectToken } from "../features/auth/authSlice";
import { useMeQuery } from "../features/auth/authApi";
import { BillPanel } from "../features/cart/BillPanel";

const Main = styled.main`
  flex: 1;
  width: 100%;
  max-width: var(--content-max);
  margin: 0 auto;
  padding: var(--space-4) var(--gutter) 0;

  @media (min-width: 1100px) {
    display: ${(p) => (p.$withPanel ? "grid" : "block")};
    grid-template-columns: minmax(0, 1fr) var(--panel-w);
    gap: var(--space-6);
  }
`;

export default function Layout() {
  const token = useSelector(selectToken);
  // Confirms the saved token is still valid; a 401 signs the user out.
  useMeQuery(undefined, { skip: !token });
  // Routes opt in to the desktop bill panel with `handle: { billPanel: true }`.
  const withPanel = useMatches().some((match) => match.handle?.billPanel);

  return (
    <>
      <Header />
      <Main id="main" $withPanel={withPanel}>
        <div>
          <Outlet />
        </div>
        {withPanel && <BillPanel />}
      </Main>
      <Footer />
      <TabBar />
    </>
  );
}
