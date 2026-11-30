import React from 'react';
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

  const renderNode = (node: any, idx: number): React.ReactNode => {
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

      // Check if text has marks
      const hasMarks = node.marks && node.marks.length > 0;

      // Parse raw <mark>text</mark> and raw [[Topic Name]] patterns typed as plain text
      const parseInlineDecorations = (text: string): React.ReactNode => {
        // Combined regex for <mark>...</mark> and [[...]]
        const regex = /(?:<mark>(.*?)<\/mark>)|(?:\[\[(.*?)\]\])/gi;
        if (!regex.test(text)) {
          return text;
        }

        const elements: React.ReactNode[] = [];
        let lastIndex = 0;
        let match: RegExpExecArray | null;

        regex.lastIndex = 0;
        while ((match = regex.exec(text)) !== null) {
          const preText = text.substring(lastIndex, match.index);
          if (preText) {
            elements.push(preText);
          }

          if (match[1] !== undefined) {
            // It was a <mark>...</mark> match
            elements.push(
              <mark key={`mark-${match.index}`} className="highlight-marker">
                {match[1]}
              </mark>
            );
          } else if (match[2] !== undefined) {
            // It was a [[...]] match
            const matchedText = match[2].trim();
            if (matchedText) {
              const targetSlug = matchedText
                .toLowerCase()
                .replace(/[^\w\s-]/g, '')
                .replace(/\s+/g, '-');

              elements.push(
                <WikiLink
                  key={`wiki-${match.index}`}
                  slug={targetSlug}
                  label={matchedText}
                  onLinkFollow={onLinkFollow}
                />
              );
            }
          }

          lastIndex = regex.lastIndex;
        }

        const remainingText = text.substring(lastIndex);
        if (remainingText) {
          elements.push(remainingText);
        }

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
    const children = node.content?.map((child: any, i: number) => renderNode(child, i));

    switch (node.type) {
      case 'paragraph': {
        const plainText = extractPlainText(node);
        const hasExistingExternalLink = plainText.includes('http://') || plainText.includes('https://');

        // If a standalone paragraph has citation indicators (e.g. pasted without bullets), add the action chips
        const isAcademicCitation =
          !hasExistingExternalLink &&
          plainText.length > 15 &&
          (/\b(18|19|20)\d{2}\b/.test(plainText) ||
            /et al\./i.test(plainText) ||
            /\b(RFC|IEEE|W3C|ACM|arXiv)\b/i.test(plainText) ||
            /["“][^"”]+["”]/.test(plainText));

        if (isAcademicCitation) {
          let searchQuery = plainText;
          const quotedMatch = plainText.match(/["“]([^"”]+)["”]/);
          if (quotedMatch && quotedMatch[1]) {
            searchQuery = quotedMatch[1];
          } else {
            searchQuery = plainText
              .replace(/^[•\-\*]\s*/, '')
              .replace(/\s*\(\d{4}\)\.?$/, '')
              .replace(/\.$/, '');
          }

          const encodedQuery = encodeURIComponent(searchQuery.trim());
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
                    title={`Search for direct PDF: "${searchQuery}"`}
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
                    title={`Search on Google Scholar: "${searchQuery}"`}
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

        // Check if item looks like a citation/paper/book/RFC/article
        // Be very generous: matches any line with a 4-digit year, quotes, "RFC", "IEEE", "W3C", "ACM", "et al", or under Further Reading
        const isAcademicCitation =
          !hasExistingExternalLink &&
          (/\b(18|19|20)\d{2}\b/.test(plainText) ||
            /et al\./i.test(plainText) ||
            /\b(RFC|IEEE|W3C|ACM|arXiv|ISO)\b/i.test(plainText) ||
            /["“][^"”]+["”]/.test(plainText) ||
            /\([A-Z][a-z]+(?:,\s*\d{4})?\)/.test(plainText));

        if (isAcademicCitation && plainText.trim().length > 4) {
          // Extract title if quoted, or strip author names for a clean search query
          let searchQuery = plainText;
          const quotedMatch = plainText.match(/["“]([^"”]+)["”]/);
          if (quotedMatch && quotedMatch[1]) {
            searchQuery = quotedMatch[1];
          } else {
            // Clean out bullet prefixes and trailing periods/years
            searchQuery = plainText
              .replace(/^[•\-\*]\s*/, '')
              .replace(/\s*\(\d{4}\)\.?$/, '')
              .replace(/\.$/, '');
          }

          const encodedQuery = encodeURIComponent(searchQuery.trim());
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
                    title={`Search for direct PDF: "${searchQuery}"`}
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
                    title={`Search on Google Scholar: "${searchQuery}"`}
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

  function extractPlainText(node: any): string {
    if (node.text) return node.text;
    if (!node.content) return '';
    return node.content.map(extractPlainText).join('');
  }

  return (
    <article className="prose-wiki">
      {doc.content.map((child: any, i: number) => renderNode(child, i))}
    </article>
  );
}
