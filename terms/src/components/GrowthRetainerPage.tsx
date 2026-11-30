import Image from "next/image";
import { Children, Fragment, type ReactNode } from "react";
import PrintButton from "@/components/PrintButton";
import SectionNav from "@/components/SectionNav";
import { Inline } from "@/components/myers/Inline";
import { GROWTH_RETAINER_MARKDOWN } from "@/content/atara/growth-retainer";
import {
  inlineText,
  parseBlocks,
  splitSections,
  type MdBlock,
} from "@/lib/agreementMarkdown";

const REFERENCE_NOTE =
  "Signed copy is handled through Zoho Sign. This page is for reference.";

function Paragraph({ lines }: { lines: string[] }) {
  return (
    <p className={lines.length > 1 ? "source-lines" : undefined}>
      {lines.map((line, index) => (
        <Fragment key={index}>
          {index > 0 ? <br /> : null}
          <Inline text={line} />
        </Fragment>
      ))}
    </p>
  );
}

function Blocks({ blocks }: { blocks: MdBlock[] }): ReactNode {
  return blocks.map((block, index) => {
    switch (block.type) {
      case "heading":
        if (block.level === 1) return null;
        return (
          <h3 key={index}>
            <Inline text={block.text} />
          </h3>
        );
      case "hr":
        return <hr key={index} />;
      case "p":
        return <Paragraph key={index} lines={block.lines} />;
      case "ul":
        return (
          <ul key={index}>
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex}>
                <Inline text={item} />
              </li>
            ))}
          </ul>
        );
      case "ol":
        return (
          <ol key={index} start={block.items[0]?.n ?? 1}>
            {block.items.map((item) => (
              <li key={item.n} value={item.n}>
                <Inline text={item.text} />
              </li>
            ))}
          </ol>
        );
      case "table":
        return (
          <table key={index}>
            <thead>
              <tr>
                {block.header.map((cell, cellIndex) => (
                  <th key={cellIndex} scope="col">
                    <Inline text={cell} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex}>
                      <Inline text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        );
      default:
        return null;
    }
  });
}

function splitNumberedTitle(title: string): { number: string; name: string } {
  const match = /^(\d+)\.\s+(.*)$/.exec(title);
  if (!match) return { number: "", name: title };
  return { number: match[1], name: match[2] };
}

export default function GrowthRetainerPage() {
  const sections = splitSections(parseBlocks(GROWTH_RETAINER_MARKDOWN));
  const preamble = sections[0]?.blocks ?? [];
  const body = sections.slice(1);
  const titleBlock = preamble.find(
    (block) => block.type === "heading" && block.level === 1,
  );
  const title =
    titleBlock?.type === "heading"
      ? inlineText(titleBlock.text)
      : "Growth Retainer Agreement";
  const partiesIndex = preamble.findIndex((block) => block.type === "p");
  const partiesBlock = partiesIndex >= 0 ? preamble[partiesIndex] : undefined;
  const parties =
    partiesBlock?.type === "p" ? partiesBlock.lines.join("\n") : "";
  const intro = preamble.filter((block, index) => {
    if (block.type === "heading" && block.level === 1) return false;
    if (index === partiesIndex) return false;
    return true;
  });

  const nav = body.map((section) => {
    const plain = inlineText(section.title ?? "");
    return { id: section.id, label: plain };
  });

  return (
    <div className="page">
      <a className="skip-link" href="#agreement">
        Skip to agreement
      </a>
      <header className="chrome no-print">
        <a
          className="chrome-brand"
          href="https://catalyst-digital-solutions.com"
        >
          <Image
            className="chrome-wordmark"
            src="/assets/cds-wordmark.png"
            alt="Catalyst Digital Solutions"
            width={200}
            height={70}
            priority
          />
        </a>
        <PrintButton />
      </header>

      <div className="shell">
        <SectionNav items={nav} />
        <article className="agreement" id="agreement">
          <p className="reference-note">{REFERENCE_NOTE}</p>
          {parties ? <p className="parties">{parties}</p> : null}
          <h1>{title}</h1>
          <Blocks blocks={intro} />
          {body.map((section) => {
            const plain = inlineText(section.title ?? "");
            const { number, name } = splitNumberedTitle(plain);
            const childArray = Children.toArray(
              <Blocks blocks={section.blocks} />,
            );
            const first = childArray[0];
            const rest = childArray.slice(1);
            return (
              <section
                key={section.id}
                className="agreement-section"
                aria-labelledby={section.id}
              >
                <div className="section-keep">
                  <h2 id={section.id}>
                    {number ? (
                      <span className="section-num">{number}.</span>
                    ) : null}{" "}
                    {name}
                  </h2>
                  {first}
                </div>
                {rest}
              </section>
            );
          })}
        </article>
      </div>
    </div>
  );
}
