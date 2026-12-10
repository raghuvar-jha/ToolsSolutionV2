import { ForkliftIllustration } from "./ForkliftIllustration";

type Props = {
  code: string;
  caption: string;
  title: string;
  body: React.ReactNode;
  children?: React.ReactNode;
};

/**
 * DESIGN.md §11.1 (36-404.png): white panel inset 15px in a `surface-muted` band, flush under the rail.
 * Illustration, then a 16/24 500 title and 14/20 body, centred. `children` holds the actions.
 */
export function ErrorPanel({ code, caption, title, body, children }: Props) {
  return (
    <div className="bg-white px-4 pt-6 pb-8 text-center md:pt-10 md:pb-[42px]">
      <ForkliftIllustration code={code} caption={caption} />
      <h1 className="mt-6 text-base leading-6 font-medium text-ink-900 md:mt-[39px]">{title}</h1>
      <p className="mt-1.5 text-sm leading-5 text-ink-700">{body}</p>
      {children}
    </div>
  );
}
