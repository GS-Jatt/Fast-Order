import styled from "styled-components";

const Panel = styled.section`
  display: grid;
  align-items: center;
  gap: var(--space-5);
  margin-bottom: var(--space-4);
  padding: var(--space-4) min(var(--space-5), 7.5vw);
  border-radius: var(--radius-md);
  background: var(--color-shell);
  color: var(--color-on-shell);

  @media (min-width: 720px) {
    grid-template-columns: 1fr auto;
    padding: var(--space-6);
  }

  & h1 {
    font-size: var(--text-2xl);
    font-weight: 800;
    letter-spacing: -0.035em;
  }
  & p {
    max-width: 34rem;
    margin-top: var(--space-2);
    opacity: 0.92;
  }
  @media (min-width: 720px) {
    & h1 {
      font-size: clamp(2rem, 1rem + 2vw, 2.75rem);
    }
    & p {
      font-size: var(--text-lg);
    }
  }
`;

const Plates = styled.div`
  display: none;

  @media (min-width: 720px) {
    display: flex;
    padding-right: var(--space-4);
  }
  & img {
    width: 8.5rem;
    aspect-ratio: 1;
    object-fit: cover;
    border: 4px solid var(--color-on-shell);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-2);
  }
  & img + img {
    margin-left: -2rem;
  }
  & img:nth-child(1) {
    transform: rotate(-6deg);
  }
  & img:nth-child(2) {
    transform: translateY(-0.75rem) rotate(2deg);
  }
  & img:nth-child(3) {
    transform: rotate(7deg);
  }
`;

/** Opening panel; `photos` are real menu photos (one per category) shown on wider screens. */
export function MenuHero({ photos }: { photos: string[] }) {
  return (
    <Panel aria-labelledby="menu-title">
      <div>
        <h1 id="menu-title">Hot food, ordered in a minute.</h1>
        <p>
          Pizza, burgers, wraps, sides, drinks and desserts. Pay cash on
          delivery. A portfolio demo: orders are real, nothing is cooked.
        </p>
      </div>
      {photos.length > 0 && (
        <Plates aria-hidden="true">
          {photos.map((url) => (
            <img key={url} src={url} alt="" width="136" height="136" />
          ))}
        </Plates>
      )}
    </Panel>
  );
}
