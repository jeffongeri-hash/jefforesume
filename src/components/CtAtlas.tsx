// Drop into src/components/CtAtlas.tsx
// <CtAtlas atlas="ct" />        head, chest and trunk
// <CtAtlas atlas="abdomen" />   abdomen and pelvis
// <CtAtlas atlas="abdomen" open="abdomen-appendicitis" />   starts on one guided read or structure
type Props = { atlas: "ct" | "abdomen"; open?: string; className?: string };

export default function CtAtlas({ atlas, open, className = "" }: Props) {
  const title = atlas === "ct" ? "Head and trunk CT atlas" : "Abdominal CT atlas";
  return (
    <iframe
      title={title}
      src={`/ct-atlas/index.html?atlas=${atlas}${open ? `#${open}` : ""}`}
      className={`block h-[100dvh] w-full border-0 ${className}`}
      allow="fullscreen"
    />
  );
}
