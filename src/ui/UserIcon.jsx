import { useState } from "react";
import { useSelector } from "react-redux";
import { FaRegUserCircle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import AccountMenu from "./AccountMenu";
import { selectCurrentUser } from "../features/auth/authSlice";

const User = styled.div`
  display: flex;
  align-items: center;
  cursor: pointer;

  & span {
    font-size: 13px;
    text-align: center;
    font-weight: 600;
  }
`;

export default function UserIcon() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const user = useSelector(selectCurrentUser);

  function handleLogout() {
    !user && navigate("/login");
    user && setIsOpen(!isOpen);
  }
  return (
    <>
      <User id="usericon" onClick={handleLogout}>
        {user ? <span>{user.name} </span> : <span>login </span>}

        <FaRegUserCircle className="icon" />
      </User>
      {isOpen && <AccountMenu setIsOpen={setIsOpen} />}
    </>
  );
}
