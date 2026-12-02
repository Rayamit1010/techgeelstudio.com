export type ChatTextPart =
  | { kind: 'text' | 'strong' | 'emphasis' | 'code'; text: string }
  | { kind: 'link'; text: string; href: string }
  | { kind: 'break' };

// Recognize only the lightweight formatting the chat UI supports. The rest
// stays text; there is no HTML parsing, and link schemes are fixed here.
const INLINE = /\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|`([^`\n]+)`|(?<![A-Za-z0-9._%+\-])([A-Za-z0-9._%+\-]{1,64}@[A-Za-z0-9.\-]{1,253}\.[A-Za-z]{2,63})(?![A-Za-z0-9-])|(?<![\d])((?:\+91[ \-]?)?[0-9]{10})(?![\d])|\r?\n/g;

export function chatTextParts(value: string): ChatTextPart[] {
  if (value.length > 20_000) return [{ kind: 'text', text: value }];
  const result: ChatTextPart[] = [];
  let cursor = 0;
  for (const match of value.matchAll(INLINE)) {
    const [raw, strong, emphasis, code, email, phone] = match;
    if (match.index > cursor) result.push({ kind: 'text', text: value.slice(cursor, match.index) });
    if (strong !== undefined) result.push({ kind: 'strong', text: strong });
    else if (emphasis !== undefined) result.push({ kind: 'emphasis', text: emphasis });
    else if (code !== undefined) result.push({ kind: 'code', text: code });
    else if (email !== undefined) result.push({ kind: 'link', text: email, href: 'mailto:' + email });
    else if (phone !== undefined) result.push({ kind: 'link', text: phone, href: 'tel:' + phone.replace(/[^+0-9]/g, '') });
    else result.push({ kind: 'break' });
    cursor = match.index + raw.length;
  }
  if (cursor < value.length) result.push({ kind: 'text', text: value.slice(cursor) });
  return result;
}
