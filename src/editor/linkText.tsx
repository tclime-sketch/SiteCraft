import type { ReactNode } from 'react';
import { sanitizeUrl } from './linkUrl';

export function renderLinkedText(text: string): ReactNode {
  const source = text || '';
  const nodes: ReactNode[] = [];
  let i = 0;
  let key = 0;
  let buffer = '';

  const flush = () => {
    if (buffer) {
      nodes.push(buffer);
      buffer = '';
    }
  };

  while (i < source.length) {
    if (source[i] === '[') {
      const closeBracket = source.indexOf(']', i + 1);
      const openParen = closeBracket >= 0 ? source[closeBracket + 1] === '(' : false;
      const closeParen = openParen ? source.indexOf(')', closeBracket + 2) : -1;
      if (closeBracket >= 0 && openParen && closeParen >= 0) {
        flush();
        const label = source.slice(i + 1, closeBracket);
        const url = source.slice(closeBracket + 2, closeParen);
        const href = sanitizeUrl(url);
        const isPage = href.startsWith('page:');
        nodes.push(
          <a
            key={`l-${key++}`}
            href={href}
            target={isPage ? undefined : '_blank'}
            rel={isPage ? undefined : 'noopener noreferrer'}
            style={{ color: '#2563eb', textDecoration: 'underline' }}
            onClick={(e) => { if (!isPage) e.stopPropagation(); }}
          >
            {label}
          </a>,
        );
        i = closeParen + 1;
        continue;
      }
    }
    buffer += source[i];
    i += 1;
  }

  flush();
  return nodes.length === 0 ? '' : nodes;
}
