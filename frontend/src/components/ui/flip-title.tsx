/** A page title whose letters flip into place. Screen readers get the plain text. */
export function FlipTitle({ text }: { text: string }) {
  const words = text.split(" ");
  const starts = words.map((_, index) => words.slice(0, index).join("").length);
  return (
    <h1 aria-label={text}>
      {words.map((word, index) => (
        <span key={index} aria-hidden="true">
          <span className="nc-flip-word">
            {[...word].map((letter, position) => (
              <span key={position} style={{ "--i": starts[index] + position } as React.CSSProperties}>{letter}</span>
            ))}
          </span>
          {index < words.length - 1 ? " " : ""}
        </span>
      ))}
    </h1>
  );
}
