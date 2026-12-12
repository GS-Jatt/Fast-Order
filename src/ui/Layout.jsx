import Navbar from "./Navbar";
import { Outlet } from "react-router-dom";
import { styled } from "styled-components";
import { useSelector } from "react-redux";
import { selectToken } from "../features/auth/authSlice";
import { useMeQuery } from "../features/auth/authApi";

const StyledLayout = styled.div`
  display: grid;
  grid-template-rows: auto 1fr auto;
  /* grid-template-columns: 1fr; */
  height: 100vh;

  /* width: 100%; */
  background-color: var(--bg-color);
`;

const Content = styled.div`
  grid-row: 2;
  overflow-y: scroll;

  & main {
    max-width: 49rem;
    margin: 0px auto;
    margin-bottom: 50px;
    border-radius: 16px;
    /* background-color: #f0edcc; */
  }
`;

export default function Layout() {
  const token = useSelector(selectToken);
  // Confirms the saved token is still valid; a 401 signs the user out.
  useMeQuery(undefined, { skip: !token });

  return (
    <StyledLayout id="layout">
      <Navbar />
      <Content>
        <main>
          <Outlet />
        </main>
      </Content>
    </StyledLayout>
  );
}
