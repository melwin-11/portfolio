import { createRoot } from "react-dom/client";
import Bookshelf, { type BookItem } from "./Bookshelf";
import css from "./index.css?inline";

type Link = { text: string; href: string };
type Work = BookItem & { links: Link[] };

/** The papers live in plain HTML inside <research-shelf> (so they're indexable and easy to edit). */
function readWorks(host: HTMLElement): Work[] {
  return [...host.querySelectorAll<HTMLElement>("li[data-id]")].map((li) => {
    const text = (sel: string) => li.querySelector(sel)?.textContent?.trim() ?? "";
    const full = text("h3"), venue = text(".venue"), summary = text(".sum");
    return {
      id: li.dataset.id!,
      title: li.dataset.label ?? full,
      author: li.dataset.kind ?? "",
      color: li.dataset.color ?? "#1f3d36",
      year: li.dataset.year,
      pages: li.dataset.pages ? Number(li.dataset.pages) : undefined,
      type: "sans",
      description: [full, venue, summary].filter(Boolean).join("\n\n"),
      links: [...li.querySelectorAll("a")].map((a) => ({ text: a.textContent ?? "", href: a.href })),
    };
  });
}

const primary =
  "inline-flex h-11 items-center rounded-full bg-neutral-900 px-5 text-[13.5px] font-medium text-white no-underline transition-transform duration-150 active:scale-[0.97] dark:bg-white dark:text-neutral-900";
const secondary =
  "h-11 rounded-full bg-black/[0.05] px-5 text-[13.5px] font-medium text-neutral-700 transition-transform duration-150 active:scale-[0.97] dark:bg-white/[0.08] dark:text-neutral-200";

class ResearchShelf extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const works = readWorks(this);
    if (!works.length) return;
    const root = this.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = css;
    const mount = document.createElement("div");
    root.append(style, mount);
    createRoot(mount).render(
      <Bookshelf
        books={works}
        ariaLabel={this.getAttribute("aria-label") ?? "Research papers and patent"}
        actions={(book, close) => (
          <>
            {(book as Work).links.map((l) => (
              <a key={l.href} className={primary} href={l.href} target="_blank" rel="noopener">{l.text}</a>
            ))}
            <button type="button" className={secondary} onClick={close}>Close</button>
          </>
        )}
      />,
    );
  }
}
if (!customElements.get("research-shelf")) customElements.define("research-shelf", ResearchShelf);
