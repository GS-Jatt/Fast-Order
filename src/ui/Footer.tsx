import styled from "styled-components";

const WEB_SOURCE_URL = "https://github.com/GS-Jatt/Fast-Order";
const API_SOURCE_URL = "https://github.com/GS-Jatt/fast_food_server";

const Foot = styled.footer`
  margin-top: var(--space-7);
  padding: var(--space-5) 0 calc(var(--tabbar-h) + 8rem);
  border-top: 1px solid var(--color-line);
  color: var(--color-ink-muted);
  font-size: var(--text-sm);

  @media (min-width: 1100px) {
    padding-bottom: var(--space-5);
  }
`;

const Inner = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2) var(--space-5);
  max-width: var(--content-max);
  margin: 0 auto;
  padding: 0 var(--gutter);

  & p {
    flex: 1 1 18rem;
  }
  & ul {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-4);
  }
  & a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: var(--color-ink);
    font-weight: 600;
  }
`;

export default function Footer() {
  return (
    <Foot>
      <Inner>
        <p>Fast Order is a portfolio demo. Orders are real in the app, but nothing is cooked or delivered.</p>
        <ul role="list">
          <li>
            <a href={WEB_SOURCE_URL} target="_blank" rel="noreferrer">
              Web source
            </a>
          </li>
          <li>
            <a href={API_SOURCE_URL} target="_blank" rel="noreferrer">
              API source
            </a>
          </li>
        </ul>
      </Inner>
    </Foot>
  );
}
