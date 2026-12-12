import { useState } from "react";
import styled from "styled-components";
import { useSelector } from "react-redux";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { useLoginMutation } from "../features/auth/authApi";
import { selectToken } from "../features/auth/authSlice";
import { safeNextPath } from "../features/auth/safeNextPath";
import { apiErrorMessage } from "../app/api";

const StyledDiv = styled.div`
  width: 100%;
  height: 80vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
`;
const LoginDiv = styled.div`
  max-width: 600px;
  height: 340px;
  /* border: solid black; */
  border-radius: 8px;
  padding: 30px 50px;
  /* background-color: #02343f6e; */
  /* color: #02343f; */
  & label {
    font-size: 19px;
    letter-spacing: 3px;
    font-weight: 700;
  }
  & button {
    width: 100%;
    height: 38px;
    border-radius: 8px;
    font-weight: 900;
    letter-spacing: 3px;
    margin-top: 15px;
    background-color: var(--main-color);
    color: var(--bg-color);
    cursor: pointer;
  }
  & h2 {
    margin-bottom: 30px;
    // text-align: center;
  }
  & span {
    display: block;
    margin-top: -30px;
    margin-bottom: 20px;
    color: red;
  }
`;
const Input = styled.input`
  padding: 20px 15px;
  height: 24px;
  width: 100%;
  border-radius: 8px;
  border: 1px solid #696464;
  margin-top: 10px;
  margin-bottom: 40px;
`;

export default function Login() {
  const [searchParams] = useSearchParams();
  const rawNext = searchParams.get("next");
  const next = safeNextPath(rawNext);
  const token = useSelector(selectToken);
  const [login, { isLoading }] = useLoginMutation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    try {
      await login({ email, password }).unwrap();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  }

  // Signing in stores the token, which re-renders this page into a redirect.
  if (token) return <Navigate to={next} replace />;

  return (
    <StyledDiv>
      <LoginDiv>
        {rawNext && <h2>Log in to place your order</h2>}
        <form onSubmit={handleSubmit}>
          <label htmlFor="login-email">Email</label>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            required
            onChange={(e) => setEmail(e.target.value)}
          />

          <label htmlFor="login-password">Password</label>
          <Input
            id="login-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <span role="alert">{error}</span>}
          <button type="submit" disabled={isLoading}>
            {isLoading ? "Logging in…" : "Login"}
          </button>
        </form>
      </LoginDiv>
      <StyledSignup>
        <span>or</span>
        <h5>
          {" "}
          <Link to={`/signup${rawNext ? `?next=${encodeURIComponent(next)}` : ""}`}>
            Signup
          </Link>
        </h5>
      </StyledSignup>
    </StyledDiv>
  );
}

const StyledSignup = styled.div`
  // margin-top: 5px;
  display: flex;
  flex-direction: column;
  align-items: center;
  & h5 {
    margin-top: 10px;
    font-size: 16px;
  }
`;
