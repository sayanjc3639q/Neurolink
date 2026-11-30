import React from 'react';
import { WikiLink } from './WikiLink';
import { MermaidDiagram } from './MermaidDiagram';
import { CodeBlock } from './CodeBlock';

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
      case 'paragraph':
        return <p key={idx}>{children}</p>;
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
      case 'listItem':
        return <li key={idx}>{children}</li>;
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
