import { Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import styled from "styled-components";
import Header from "./Header";
import TabBar from "./TabBar";
import Footer from "./Footer";
import { selectToken } from "../features/auth/authSlice";
import { useMeQuery } from "../features/auth/authApi";

const Main = styled.main`
  flex: 1;
  width: 100%;
  max-width: var(--content-max);
  margin: 0 auto;
  padding: var(--space-4) var(--gutter) 0;
`;

export default function Layout() {
  const token = useSelector(selectToken);
  // Confirms the saved token is still valid; a 401 signs the user out.
  useMeQuery(undefined, { skip: !token });

  return (
    <>
      <Header />
      <Main id="main">
        <Outlet />
      </Main>
      <Footer />
      <TabBar />
    </>
  );
}
