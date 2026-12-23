/** Splits prose with inline `[^source-id]` marks into text and numbered references. */
export function cite(text: string, sources: string[]): { text?: string; id?: string; n?: number }[] {
  return text
    .split(/(\[\^[a-z0-9-]+\])/)
    .filter(Boolean)
    .map((part) => {
      const id = /^\[\^(.+)\]$/.exec(part)?.[1];
      return id ? { id, n: sources.indexOf(id) + 1 } : { text: part };
    });
}

export const plain = (text: string) => text.replace(/\[\^[a-z0-9-]+\]/g, '');
