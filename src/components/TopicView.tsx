import React from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { WikiLink } from './WikiLink';
import { MermaidDiagram } from './MermaidDiagram';
import { CodeBlock } from './CodeBlock';
import { FileText, ExternalLink, GraduationCap } from 'lucide-react';

interface TopicViewProps {
  contentJson: string;
  onLinkFollow?: (slug: string, label: string) => void;
}

export function TopicView({ contentJson, onLinkFollow }: TopicViewProps) {
  let doc: any = null;
  try {
    doc = JSON.parse(contentJson);
  } catch {
    doc = null;
  }

  if (!doc || !doc.content) {
    return <p className="text-pencil italic">No content available for this topic.</p>;
  }

  function extractPlainText(node: any): string {
    if (node.text) return node.text;
    if (!node.content) return '';
    return node.content.map(extractPlainText).join('');
  }

  function cleanCitationForSearch(raw: string): string {
    // If title is in quotes or italics, prefer the quoted portion
    const quotedMatch = raw.match(/["“]([^"”]+)["”]/);
    if (quotedMatch && quotedMatch[1]) {
      return quotedMatch[1].trim();
    }
    // If it has " by Author", strip the author part for a cleaner title search
    const byMatch = raw.match(/^(.+?)\s+by\s+[A-Z]/i);
    if (byMatch && byMatch[1] && byMatch[1].length > 5) {
      return byMatch[1].replace(/^[•\-\*]\s*/, '').trim();
    }
    // Otherwise clean bullet prefixes, trailing periods or years
    return raw
      .replace(/^[•\-\*]\s*/, '')
      .replace(/\s*\(\d{4}\)\.?$/, '')
      .replace(/\.$/, '')
      .trim();
  }

  const renderNode = (
    node: any,
    idx: number,
    isUnderFurtherReading = false,
    isInsideListItem = false
  ): React.ReactNode => {
    if (!node) return null;

    // Custom wikiLink node
    if (node.type === 'wikiLink' && node.attrs) {
      return (
        <WikiLink
          key={idx}
          slug={node.attrs.slug}
          label={node.attrs.label || node.attrs.slug}
          onLinkFollow={onLinkFollow}
        />
      );
    }

    // Text with marks or raw [[Title]] bracketed syntax
    if (node.type === 'text') {
      let textContent = node.text || '';
      const hasMarks = node.marks && node.marks.length > 0;

      const parseInlineDecorations = (text: string): React.ReactNode => {
        const regex = /(?:\$\$([\s\S]+?)\$\$)|(?:\\\[([\s\S]+?)\\\])|(?:\$([^$\n]+?)\$)|(?:\\\(([^)\n]+?)\\\))|(?:<mark>(.*?)<\/mark>)|(?:\[\[(.*?)\]\])/gi;
        if (!regex.test(text)) {
          return text;
        }

        const elements: React.ReactNode[] = [];
        let lastIndex = 0;
        let match: RegExpExecArray | null;

        regex.lastIndex = 0;
        while ((match = regex.exec(text)) !== null) {
          const preText = text.substring(lastIndex, match.index);
          if (preText) elements.push(preText);

          const blockLatex = match[1] ?? match[2];
          const inlineLatex = match[3] ?? match[4];

          if (blockLatex !== undefined) {
            // Block LaTeX $$...$$ or \[...\]
            const html = katex.renderToString(blockLatex.trim(), {
              displayMode: true,
              throwOnError: false,
            });
            elements.push(
              <span
                key={`math-block-${match.index}`}
                className="block my-3 overflow-x-auto text-center"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            );
          } else if (inlineLatex !== undefined) {
            // Inline LaTeX $...$ or \(...\)
            const html = katex.renderToString(inlineLatex.trim(), {
              displayMode: false,
              throwOnError: false,
            });
            elements.push(
              <span
                key={`math-inline-${match.index}`}
                dangerouslySetInnerHTML={{ __html: html }}
              />
            );
          } else if (match[5] !== undefined) {
            elements.push(
              <mark key={`mark-${match.index}`} className="highlight-marker">
                {match[5]}
              </mark>
            );
          } else if (match[6] !== undefined) {
            const targetTitle = match[6].trim();
            const targetSlug = targetTitle
              .toLowerCase()
              .replace(/[^\w\s-]/g, '')
              .trim()
              .replace(/\s+/g, '-')
              .replace(/^-+|-+$/g, '');
            elements.push(
              <WikiLink
                key={`wiki-${match.index}`}
                slug={targetSlug}
                label={targetTitle}
                onLinkFollow={onLinkFollow}
              />
            );
          }

          lastIndex = match.index + match[0].length;
        }

        const postText = text.substring(lastIndex);
        if (postText) elements.push(postText);
        return <>{elements}</>;
      };

      let element: React.ReactNode = parseInlineDecorations(textContent);

      if (hasMarks) {
        for (const mark of node.marks) {
          if (mark.type === 'bold') {
            element = <strong>{element}</strong>;
          } else if (mark.type === 'italic') {
            element = <em>{element}</em>;
          } else if (mark.type === 'highlight') {
            element = <mark className="highlight-marker">{element}</mark>;
          } else if (mark.type === 'code') {
            element = <code>{element}</code>;
          } else if (mark.type === 'link') {
            element = (
              <a
                href={mark.attrs?.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-biro underline underline-offset-2 hover:opacity-80"
              >
                {element}
              </a>
            );
          } else if (mark.type === 'wikiLink' && mark.attrs) {
            element = (
              <WikiLink
                slug={mark.attrs.slug}
                label={node.text || mark.attrs.label}
                onLinkFollow={onLinkFollow}
              />
            );
          }
        }
      }
      return <React.Fragment key={idx}>{element}</React.Fragment>;
    }

    // Blocks
    const nextInsideListItem = node.type === 'listItem' ? true : node.type === 'paragraph' ? false : isInsideListItem;
    const children = node.content?.map((child: any, i: number) =>
      renderNode(child, i, isUnderFurtherReading, nextInsideListItem)
    );

    switch (node.type) {
      case 'paragraph': {
        const plainText = extractPlainText(node);
        const hasExistingExternalLink = plainText.includes('http://') || plainText.includes('https://');

        // If inside Further Reading or looks like a citation (skip if already inside a listItem)
        const isCitation =
          !isInsideListItem &&
          !hasExistingExternalLink &&
          (isUnderFurtherReading ||
            (plainText.length > 12 &&
              (/\b(18|19|20)\d{2}\b/.test(plainText) ||
                /et al\./i.test(plainText) ||
                /\b(RFC|IEEE|W3C|ACM|arXiv)\b/i.test(plainText) ||
                /["“][^"”]+["”]/.test(plainText))));

        if (isCitation && plainText.trim().length > 3) {
          const cleanQuery = cleanCitationForSearch(plainText);
          const encodedQuery = encodeURIComponent(cleanQuery);
          const scholarUrl = `https://scholar.google.com/scholar?q=${encodedQuery}`;
          const pdfSearchUrl = `https://www.google.com/search?q=${encodedQuery}+filetype:pdf`;

          return (
            <p key={idx} className="my-2 leading-relaxed">
              <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span>{children}</span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-sans select-none print:hidden shrink-0 ml-1">
                  <a
                    href={pdfSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1 px-1.5 py-0.5 bg-margin hover:bg-paper text-pencil hover:text-redline border border-rule hover:border-redline/60 rounded-xs transition-colors"
                    title={`Search for direct PDF: "${cleanQuery}"`}
                  >
                    <FileText className="w-3 h-3 text-redline" />
                    <span>PDF</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                  </a>
                  <a
                    href={scholarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1 px-1.5 py-0.5 bg-margin hover:bg-paper text-pencil hover:text-biro border border-rule hover:border-biro/60 rounded-xs transition-colors"
                    title={`Search on Google Scholar: "${cleanQuery}"`}
                  >
                    <GraduationCap className="w-3 h-3 text-biro" />
                    <span>Scholar</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                  </a>
                </span>
              </span>
            </p>
          );
        }

        return <p key={idx}>{children}</p>;
      }
      case 'heading': {
        const level = node.attrs?.level || 2;
        const textContent = extractPlainText(node);
        const headingId = textContent
          .toLowerCase()
          .replace(/[^\w\s-]/g, '')
          .replace(/\s+/g, '-');

        if (level === 2) {
          return (
            <h2 key={idx} id={headingId}>
              {children}
            </h2>
          );
        }
        return (
          <h3 key={idx} id={headingId}>
            {children}
          </h3>
        );
      }
      case 'bulletList':
        return <ul key={idx}>{children}</ul>;
      case 'orderedList':
        return <ol key={idx}>{children}</ol>;
      case 'listItem': {
        const plainText = extractPlainText(node);
        const hasExistingExternalLink = plainText.includes('http://') || plainText.includes('https://');

        // MUST INCLUDE: Any bullet point under Further Reading, OR matching citation patterns anywhere
        const shouldAddActions =
          !hasExistingExternalLink &&
          (isUnderFurtherReading ||
            /\b(18|19|20)\d{2}\b/.test(plainText) ||
            /et al\./i.test(plainText) ||
            /\b(RFC|IEEE|W3C|ACM|arXiv|ISO|WHATWG)\b/i.test(plainText) ||
            /\bby\s+[A-Z]/i.test(plainText) ||
            /["“][^"”]+["”]/.test(plainText));

        if (shouldAddActions && plainText.trim().length > 3) {
          const cleanQuery = cleanCitationForSearch(plainText);
          const encodedQuery = encodeURIComponent(cleanQuery);
          const scholarUrl = `https://scholar.google.com/scholar?q=${encodedQuery}`;
          const pdfSearchUrl = `https://www.google.com/search?q=${encodedQuery}+filetype:pdf`;

          return (
            <li key={idx} className="my-1.5 leading-relaxed">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span>{children}</span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-sans select-none print:hidden shrink-0 ml-1">
                  <a
                    href={pdfSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1 px-1.5 py-0.5 bg-margin hover:bg-paper text-pencil hover:text-redline border border-rule hover:border-redline/60 rounded-xs transition-colors"
                    title={`Search for direct PDF: "${cleanQuery}"`}
                  >
                    <FileText className="w-3 h-3 text-redline" />
                    <span>PDF</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                  </a>
                  <a
                    href={scholarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1 px-1.5 py-0.5 bg-margin hover:bg-paper text-pencil hover:text-biro border border-rule hover:border-biro/60 rounded-xs transition-colors"
                    title={`Search on Google Scholar: "${cleanQuery}"`}
                  >
                    <GraduationCap className="w-3 h-3 text-biro" />
                    <span>Scholar</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                  </a>
                </span>
              </div>
            </li>
          );
        }

        return <li key={idx}>{children}</li>;
      }
      case 'blockquote':
        return <blockquote key={idx}>{children}</blockquote>;
      case 'codeBlock': {
        const rawCode = extractPlainText(node);
        const lang = (node.attrs?.language || '').toLowerCase().trim();
        const isMermaid =
          lang === 'mermaid' ||
          /^(graph|flowchart|sequenceDiagram|classDiagram|stateDiagram|erDiagram|journey|gantt|pie|gitGraph|mindmap|timeline)/im.test(
            rawCode.trim()
          );

        if (isMermaid) {
          return <MermaidDiagram key={idx} code={rawCode} />;
        }

        return (
          <CodeBlock key={idx} rawCode={rawCode} language={lang}>
            {children}
          </CodeBlock>
        );
      }
      case 'horizontalRule':
        return <hr key={idx} className="my-8 border-rule" />;
      case 'image':
        return (
          <figure key={idx} className="my-6 max-w-2xl mx-auto">
            <img
              src={node.attrs?.src}
              alt={node.attrs?.alt || 'Topic illustration'}
              title={node.attrs?.title || ''}
              className="max-w-full max-h-[480px] object-contain border border-rule rounded mx-auto"
              loading="lazy"
            />
            {node.attrs?.title && (
              <figcaption className="text-center text-xs text-pencil italic mt-2">
                {node.attrs.title}
              </figcaption>
            )}
          </figure>
        );
      case 'table':
        return (
          <div key={idx} className="overflow-x-auto my-6">
            <table className="w-full border-collapse border border-rule text-sm">
              <tbody>{children}</tbody>
            </table>
          </div>
        );
      case 'tableRow':
        return <tr key={idx} className="border-b border-rule">{children}</tr>;
      case 'tableHeader':
        return (
          <th
            key={idx}
            className="border border-rule bg-margin px-3 py-2 text-left font-serif font-semibold text-ink text-xs"
          >
            {children}
          </th>
        );
      case 'tableCell':
        return (
          <td key={idx} className="border border-rule px-3 py-2 text-ink text-xs align-top">
            {children}
          </td>
        );
      default:
        return <div key={idx}>{children}</div>;
    }
  };

  // Iterate through top-level content and track section boundaries
  let isUnderFurtherReading = false;

  return (
    <article className="prose-wiki">
      {doc.content.map((child: any, i: number) => {
        if (child.type === 'heading' && (child.attrs?.level === 2 || !child.attrs?.level)) {
          const headingText = extractPlainText(child).toLowerCase();
          isUnderFurtherReading =
            headingText.includes('further reading') ||
            headingText.includes('references') ||
            headingText.includes('bibliography');
        }
        return renderNode(child, i, isUnderFurtherReading);
      })}
    </article>
  );
}
