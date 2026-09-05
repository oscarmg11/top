function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('**') ? (
          <strong key={i}>{part.slice(2, -2)}</strong>
        ) : part.startsWith('*') ? (
          <em key={i}>{part.slice(1, -1)}</em>
        ) : (
          part
        ),
      )}
    </>
  );
}
export default function Review({ markdown }: { markdown: string }) {
  return (
    <>
      {markdown
        .split('\n')
        .filter(Boolean)
        .map((line, i) =>
          line.startsWith('## ') ? (
            <h3 key={i}>
              <Inline text={line.slice(3)} />
            </h3>
          ) : line.startsWith('> ') ? (
            <blockquote key={i}>
              <Inline text={line.slice(2)} />
            </blockquote>
          ) : (
            <p key={i}>
              <Inline text={line} />
            </p>
          ),
        )}
    </>
  );
}
