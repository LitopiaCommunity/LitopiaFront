import { Marked, Token } from 'marked';

/** The candidature is under an h2. */
const HEADING_SHIFT = 2;
const HIDDEN = '[masqué]';

/** Mail and IP addresses, and the old Discord names: « Pseudo#1234 ». */
const CONTACTS = [
  /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g,
  /\b\d{1,3}(?:\.\d{1,3}){3}\b/g,
  /[\p{L}\p{N}_.]+ ?#\d{4}\b/gu,
];

const markdown = new Marked({
  // Written in a form: a new line is a new line
  breaks: true,
  walkTokens: (token: Token) => {
    if (token.type === 'heading') {
      token['depth'] = Math.min(token['depth'] + HEADING_SHIFT, 6);
    }
    // An image, even written in HTML, would tell its site who reads the page: only its words are left
    if (token.type === 'image' || token.type === 'html') {
      Object.assign(token, { type: 'text', tokens: undefined });
    }
  },
});

/** The HTML of a candidature, still to be sanitized. */
export function candidatureHtml(candidature: string): string {
  return (
    markdown
      .parse(candidature, { async: false })
      // The only tags are those of the Markdown: the others have become text
      .replaceAll('<a href=', '<a rel="nofollow ugc noopener" href=')
  );
}

/** The means to reach its author are hidden. */
export function withoutContacts(text: string): string {
  return CONTACTS.reduce(
    (hidden, contact) => hidden.replace(contact, HIDDEN),
    text,
  );
}
