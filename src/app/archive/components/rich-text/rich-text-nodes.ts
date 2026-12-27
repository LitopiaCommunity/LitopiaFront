import { marked, Token, Tokens } from 'marked';
import { FicheRef } from '../../../apis/archive-api';
import { RefTable } from '../../refs';

/** A story of the archive, ready for a template: no HTML in it, only text. */
export type RichTextNode =
  | { kind: 'text' | 'code'; text: string }
  | {
      kind: 'paragraph' | 'list' | 'item' | 'strong' | 'emphasis';
      children: RichTextNode[];
    }
  | { kind: 'fiche'; fiche: FicheRef; children: RichTextNode[] }
  | { kind: 'break' };

/**
 * Reads the light Markdown of the archive. A link gives the id of a fiche: [text](dreidro).
 * What is not expected (HTML, an unknown id) stays a text, as it was written.
 */
export function parseRichText(
  markdown: string,
  refs: RefTable,
): RichTextNode[] {
  return marked.lexer(markdown).flatMap((token) => toNodes(token, refs));
}

function toNodes(token: Token, refs: RefTable): RichTextNode[] {
  // Nicknames such as _Alexiis_ keep their underscores: the archive only uses asterisks
  const isEmphasis = token.type === 'em' || token.type === 'strong';
  if (isEmphasis && token.raw.startsWith('_')) {
    const underscores = textNode(token.type === 'em' ? '_' : '__');
    return [underscores, ...childrenOf(token, refs), underscores];
  }
  const children = childrenOf(token, refs);
  switch (token.type) {
    case 'space':
      return [];
    case 'paragraph':
      return [{ kind: 'paragraph', children }];
    case 'list':
      return [{ kind: 'list', children }];
    case 'list_item':
      return [{ kind: 'item', children }];
    case 'strong':
      return [{ kind: 'strong', children }];
    case 'em':
      return [{ kind: 'emphasis', children }];
    case 'codespan':
      return [{ kind: 'code', text: token['text'] }];
    case 'br':
      return [{ kind: 'break' }];
    case 'escape':
      return [textNode(token['text'])];
    case 'link': {
      const fiche = refs.get(token['href']);
      return fiche ? [{ kind: 'fiche', fiche, children }] : children;
    }
    default:
      return children;
  }
}

/** A token without parts is its own text. */
function childrenOf(token: Token, refs: RefTable): RichTextNode[] {
  const parts = partsOf(token);
  return parts
    ? parts.flatMap((part) => toNodes(part, refs))
    : [textNode(token.raw)];
}

function textNode(text: string): RichTextNode {
  return { kind: 'text', text };
}

function partsOf(token: Token): Token[] | undefined {
  if (token.type === 'list') {
    return (token as Tokens.List).items;
  }
  return 'tokens' in token ? token.tokens : undefined;
}
