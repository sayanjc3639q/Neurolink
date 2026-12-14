export interface ParsedMarkdownTopic {
  title: string;
  summary: string;
  tags: string[];
  bodyHtml: string;
}

/**
 * Parses a complete Neurolink Markdown document (including TITLE, SUMMARY, TAGS, BODY
 * or YAML frontmatter, optionally wrapped in a single ```markdown code fence) into
 * structured fields and clean HTML for Tiptap.
 */
export function parseFullMarkdownTopic(rawInput: string): ParsedMarkdownTopic {
  let text = rawInput.trim();

  // Strip outer ```markdown ... ``` or ```md ... ``` or ``` ... ``` wrapper if present
  const outerFenceMatch = text.match(/^```(?:markdown|md)?\s*\r?\n([\s\S]*?)\r?\n```\s*$/i);
  if (outerFenceMatch) {
    text = outerFenceMatch[1].trim();
  }

  let title = '';
  let summary = '';
  let tags: string[] = [];
  let bodyMd = text;

  // 1. Check for YAML frontmatter (--- ... ---)
  const yamlMatch = text.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n([\s\S]*)$/);
  if (yamlMatch) {
    const frontmatter = yamlMatch[1];
    bodyMd = yamlMatch[2].trim();

    const titleLine = frontmatter.match(/^title:\s*(.+)$/im);
    if (titleLine) title = titleLine[1].replace(/^["']|["']$/g, '').trim();

    const summaryLine = frontmatter.match(/^(?:summary|description):\s*(.+)$/im);
    if (summaryLine) summary = summaryLine[1].replace(/^["']|["']$/g, '').trim();

    const tagsLine = frontmatter.match(/^tags:\s*(.+)$/im);
    if (tagsLine) {
      tags = tagsLine[1]
        .replace(/^\[|\]$/g, '')
        .split(',')
        .map((t) => t.replace(/^["'\s]+|["'\s]+$/g, '').toLowerCase())
        .filter(Boolean);
    }
  } else {
    // 2. Check for Neurolink's TITLE: / SUMMARY: / TAGS: / BODY: format
    const bodySplit = text.split(/(?:^|\r?\n)BODY:\s*\r?\n/i);
    if (bodySplit.length >= 2) {
      const headerPart = bodySplit[0];
      bodyMd = bodySplit.slice(1).join('\nBODY:\n').trim();

      const titleMatch = headerPart.match(/TITLE:\s*\r?\n?([^\r\n]+)/i);
      if (titleMatch) title = titleMatch[1].trim();

      const summaryMatch = headerPart.match(/SUMMARY:\s*\r?\n?([\s\S]*?)(?=\r?\n(?:TAGS:|BODY:)|$)/i);
      if (summaryMatch) summary = summaryMatch[1].replace(/\r?\n/g, ' ').trim();

      const tagsMatch = headerPart.match(/TAGS:\s*\r?\n?([^\r\n]+)/i);
      if (tagsMatch) {
        tags = tagsMatch[1]
          .split(',')
          .map((t) => t.replace(/[`"']/g, '').trim().toLowerCase())
          .filter(Boolean);
      }
    } else {
      // 3. Fallback: extract first H1 (# Title) if present
      const h1Match = bodyMd.match(/^#\s+(.+)\r?\n/);
      if (h1Match) {
        title = h1Match[1].trim();
        bodyMd = bodyMd.slice(h1Match[0].length).trim();
      }
    }
  }

  return {
    title,
    summary: summary.slice(0, 280),
    tags: tags.slice(0, 20),
    bodyHtml: markdownToHtml(bodyMd),
  };
}

/**
 * Lightweight, dependency-free Markdown to Tiptap-compatible HTML converter.
 */
export function markdownToHtml(md: string): string {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const htmlParts: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code blocks
    const fenceMatch = line.match(/^```([a-zA-Z0-9_-]*)\s*$/);
    if (fenceMatch) {
      const lang = fenceMatch[1].toLowerCase();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].match(/^```\s*$/)) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      const escapedCode = escapeHtml(codeLines.join('\n'));
      const classAttr = lang ? ` class="language-${lang}"` : '';
      htmlParts.push(`<pre><code${classAttr}>${escapedCode}</code></pre>`);
      continue;
    }

    // Blank line
    if (!line.trim()) {
      i++;
      continue;
    }

    // Horizontal rule
    if (/^(?:---|\*\*\*|___)\s*$/.test(line.trim())) {
      htmlParts.push('<hr>');
      i++;
      continue;
    }

    // Headings
    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = Math.min(Math.max(headingMatch[1].length, 2), 3);
      htmlParts.push(`<h${level}>${formatInline(headingMatch[2].trim())}</h${level}>`);
      i++;
      continue;
    }

    // Blockquote
    if (line.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].startsWith('>')) {
        quoteLines.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      htmlParts.push(`<blockquote><p>${formatInline(quoteLines.join(' '))}</p></blockquote>`);
      continue;
    }

    // Markdown Table
    if (line.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) {
      const parseRow = (rowLine: string) =>
        rowLine
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((cell) => cell.trim());

      const headers = parseRow(line);
      i += 2; // skip header and separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') {
        rows.push(parseRow(lines[i]));
        i++;
      }

      let tableHtml = '<table><thead><tr>';
      for (const h of headers) {
        tableHtml += `<th>${formatInline(h)}</th>`;
      }
      tableHtml += '</tr></thead><tbody>';
      for (const row of rows) {
        tableHtml += '<tr>';
        for (let c = 0; c < headers.length; c++) {
          tableHtml += `<td>${formatInline(row[c] || '')}</td>`;
        }
        tableHtml += '</tr>';
      }
      tableHtml += '</tbody></table>';
      htmlParts.push(tableHtml);
      continue;
    }

    // Unordered list
    if (/^\s*[-*•]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*•]\s+/, ''));
        i++;
      }
      htmlParts.push(`<ul>${items.map((item) => `<li>${formatInline(item)}</li>`).join('')}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
        i++;
      }
      htmlParts.push(`<ol>${items.map((item) => `<li>${formatInline(item)}</li>`).join('')}</ol>`);
      continue;
    }

    // Paragraph (collect consecutive non-special lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].match(/^```/) &&
      !lines[i].match(/^#{1,4}\s+/) &&
      !lines[i].startsWith('>') &&
      !/^\s*[-*•]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !/^(?:---|\*\*\*|___)\s*$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    if (paraLines.length > 0) {
      htmlParts.push(`<p>${formatInline(paraLines.join(' '))}</p>`);
    }
  }

  return htmlParts.join('\n');
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatInline(text: string): string {
  // Preserve <mark>...</mark> before escaping
  let out = text
    .replace(/<mark>/gi, '%%MARK_OPEN%%')
    .replace(/<\/mark>/gi, '%%MARK_CLOSE%%');

  out = escapeHtml(out);

  out = out
    .replace(/%%MARK_OPEN%%/g, '<mark>')
    .replace(/%%MARK_CLOSE%%/g, '</mark>');

  // Inline code
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  // Bold (**text**)
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // Italic (*text*)
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  // Markdown images ![alt](url) or ![alt](url "title")
  out = out.replace(
    /!\[([^\]]*)\]\((https?:\/\/[^\s)]+)(?:\s+&quot;([^&]+)&quot;)?\)/g,
    '<img src="$2" alt="$1" title="$3" />'
  );
  // External Markdown links [label](url)
  out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

  return out;
}
