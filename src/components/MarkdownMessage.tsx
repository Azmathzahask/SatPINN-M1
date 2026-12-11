import React from 'react';
import { normalizeAgentMarkdown } from '../services/agentContext';

interface MarkdownMessageProps {
  content: string;
  isUser?: boolean;
}

function renderInlineFormatting(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Matches `code`, **bold**, __bold__, *italic*, _italic_, or [label](https://url)
  const tokenRegex = /(`[^`\n]+`|\*\*[^*\n]+?\*\*|__[^_\n]+?__|(?<!\*)\*[^*\n]+?\*(?!\*)|\[[^\]\n]+\]\(https?:\/\/[^\s)]+\))/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${idx++}`;

    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-950/90 border border-cyan-900/60 text-cyan-300 font-mono text-[11px]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (
      (token.startsWith('**') && token.endsWith('**')) ||
      (token.startsWith('__') && token.endsWith('__'))
    ) {
      nodes.push(
        <strong key={key} className="font-semibold text-slate-50">
          {renderInlineFormatting(token.slice(2, -2), `${key}-b`)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key} className="italic text-slate-200">
          {renderInlineFormatting(token.slice(1, -1), `${key}-i`)}
        </em>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
      if (linkMatch) {
        nodes.push(
          <a
            key={key}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-400 underline decoration-cyan-500/50 hover:text-cyan-300"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        nodes.push(token);
      }
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function isTableSeparatorLine(line: string): boolean {
  const trimmed = line.trim();
  return /^\|?(\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?$/.test(trimmed);
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map(cell => cell.trim());
}

export const MarkdownMessage: React.FC<MarkdownMessageProps> = ({ content, isUser = false }) => {
  if (isUser) {
    return <p className="font-sans text-xs whitespace-pre-wrap leading-relaxed">{content}</p>;
  }

  const normalized = normalizeAgentMarkdown(content);
  const lines = normalized.split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block ```
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // consume closing ```
      blocks.push(
        <div key={`code-${i}`} className="my-1.5 rounded-lg overflow-hidden border border-slate-700/80 bg-slate-950/90">
          {lang && (
            <div className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-cyan-400/90 bg-slate-900/90 border-b border-slate-800">
              {lang}
            </div>
          )}
          <pre className="p-2.5 overflow-x-auto text-[11px] font-mono text-slate-200 leading-relaxed">
            <code>{codeLines.join('\n')}</code>
          </pre>
        </div>
      );
      continue;
    }

    // Horizontal rule
    if (/^(?:---|\*\*\*|___)\s*$/.test(trimmed)) {
      blocks.push(<hr key={`hr-${i}`} className="my-2 border-slate-800" />);
      i++;
      continue;
    }

    // Headings (# .. ######), stripping any duplicated leading hashes
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2].replace(/^#+\s*/, '').trim();
      const headingClasses =
        level === 1
          ? 'text-sm font-bold text-cyan-200 mt-2.5 mb-1 tracking-wide'
          : level === 2
          ? 'text-[13px] font-bold text-cyan-300 mt-2.5 mb-1'
          : 'text-[11px] font-bold text-cyan-300 mt-2.5 mb-1 uppercase tracking-wider pb-0.5 border-b border-cyan-900/40';
      blocks.push(
        <div key={`h-${i}`} className={headingClasses}>
          {renderInlineFormatting(headingText, `h-${i}`)}
        </div>
      );
      i++;
      continue;
    }

    // Markdown Table
    if (
      trimmed.includes('|') &&
      i + 1 < lines.length &&
      isTableSeparatorLine(lines[i + 1])
    ) {
      const headers = splitTableRow(lines[i]);
      i += 2; // skip header & separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim() !== '') {
        rows.push(splitTableRow(lines[i]));
        i++;
      }

      blocks.push(
        <div key={`tbl-${i}`} className="my-2 overflow-x-auto rounded-lg border border-slate-800 bg-slate-950/60">
          <table className="w-full text-left border-collapse text-[11px] font-sans">
            <thead>
              <tr className="bg-slate-900/90 border-b border-slate-800 text-cyan-300">
                {headers.map((h, hIdx) => (
                  <th key={hIdx} className="px-2.5 py-1.5 font-semibold whitespace-nowrap">
                    {renderInlineFormatting(h, `th-${i}-${hIdx}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-900/40">
                  {headers.map((_h, cIdx) => (
                    <td key={cIdx} className="px-2.5 py-1.5 text-slate-200 align-top">
                      {renderInlineFormatting(row[cIdx] || '', `td-${i}-${rIdx}-${cIdx}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push(
        <blockquote
          key={`bq-${i}`}
          className="my-1.5 pl-2.5 border-l-2 border-cyan-500/70 text-slate-300 italic text-xs space-y-1"
        >
          {quoteLines.map((ql, qIdx) => (
            <p key={qIdx}>{renderInlineFormatting(ql, `bq-${i}-${qIdx}`)}</p>
          ))}
        </blockquote>
      );
      continue;
    }

    // Unordered list (* or -)
    if (/^\s*[-*•]\s+/.test(line)) {
      const items: Array<{ indent: number; text: string }> = [];
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
        const m = lines[i].match(/^(\s*)[-*•]\s+(.+)$/);
        if (m) {
          items.push({ indent: m[1].length, text: m[2] });
        }
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-1 space-y-1 pl-4 list-disc marker:text-cyan-400">
          {items.map((item, idx) => (
            <li
              key={idx}
              style={item.indent >= 2 ? { marginLeft: '0.75rem' } : undefined}
              className="text-xs text-slate-200 leading-relaxed pl-0.5"
            >
              {renderInlineFormatting(item.text, `ul-${i}-${idx}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list (1. 2. ...)
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: Array<{ num: string; text: string }> = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const m = lines[i].match(/^\s*(\d+)\.\s+(.+)$/);
        if (m) {
          items.push({ num: m[1], text: m[2] });
        }
        i++;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="my-1 space-y-1 pl-4 list-decimal marker:text-cyan-400 marker:font-mono">
          {items.map((item, idx) => (
            <li key={idx} className="text-xs text-slate-200 leading-relaxed pl-0.5">
              {renderInlineFormatting(item.text, `ol-${i}-${idx}`)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Regular paragraph (stop before next block element)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i];
      const curTrim = cur.trim();
      if (
        !curTrim ||
        curTrim.startsWith('```') ||
        /^(#{1,6})\s+/.test(curTrim) ||
        /^\s*[-*•]\s+/.test(cur) ||
        /^\s*\d+\.\s+/.test(cur) ||
        curTrim.startsWith('>') ||
        /^(?:---|\*\*\*|___)\s*$/.test(curTrim) ||
        (curTrim.includes('|') && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1]))
      ) {
        break;
      }
      paraLines.push(curTrim);
      i++;
    }

    if (paraLines.length > 0) {
      blocks.push(
        <p key={`p-${i}`} className="text-xs text-slate-200 leading-relaxed">
          {renderInlineFormatting(paraLines.join(' '), `p-${i}`)}
        </p>
      );
    } else {
      i++;
    }
  }

  return <div className="font-sans space-y-1.5 break-words">{blocks}</div>;
};
