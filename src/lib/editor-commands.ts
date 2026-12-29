export interface TextEdit {
  from: number;
  to: number;
  insert: string;
  select: [number, number];
}

const LIST_ITEM = /^([ \t]*(?:>[ \t]?)*[ \t]*)(?:([-*+])|(\d{1,9})([.)]))([ \t]+)(\[[ xX]\][ \t]+)?/;
const QUOTE = /^[ \t]*(?:>[ \t]?)+/;

const lineStartAt = (value: string, position: number) => value.lastIndexOf("\n", position - 1) + 1;

const isInCodeBlock = (value: string, position: number) =>
  (value.slice(0, lineStartAt(value, position)).match(/^ {0,3}```/gm)?.length ?? 0) % 2 === 1;

export function toggleWrap(value: string, start: number, end: number, mark: "**" | "*"): TextEdit {
  if (value.slice(start, end).trim()) {
    while (/\s/.test(value[start])) start++;
    while (/\s/.test(value[end - 1])) end--;
  }

  const size = mark.length;
  const isMarked = (stars: number) => (size === 2 ? stars >= 2 : stars % 2 === 1);
  const inner = value.slice(start, end);

  const around = Math.min(value.slice(0, start).match(/\**$/)![0].length, value.slice(end).match(/^\**/)![0].length);
  if (isMarked(around)) {
    return { from: start - size, to: end + size, insert: inner, select: [start - size, end - size] };
  }

  const within = Math.min(inner.match(/^\**/)![0].length, inner.match(/\**$/)![0].length);
  if (inner.length >= 2 * size && isMarked(within)) {
    const unwrapped = inner.slice(size, -size);
    return { from: start, to: end, insert: unwrapped, select: [start, start + unwrapped.length] };
  }

  return { from: start, to: end, insert: `${mark}${inner}${mark}`, select: [start + size, end + size] };
}

export function makeLink(value: string, start: number, end: number): TextEdit {
  const selected = value.slice(start, end);
  const isAddress = /^(https?:\/\/|mailto:|www\.)\S+$/i.test(selected);
  const label = isAddress || !selected ? "text" : selected;
  const address = isAddress ? selected : "url";
  const insert = `[${label}](${address})`;
  const offset = label === "text" ? 1 : label.length + 3;
  const length = label === "text" ? label.length : address.length;
  return { from: start, to: end, insert, select: [start + offset, start + offset + length] };
}

export function continueLine(value: string, start: number, end: number): TextEdit | null {
  if (start !== end || isInCodeBlock(value, start)) return null;

  const lineStart = lineStartAt(value, start);
  const line = value.slice(lineStart, start);
  const item = line.match(LIST_ITEM);
  const prefix = item?.[0] ?? line.match(QUOTE)?.[0];
  if (!prefix) return null;

  const restOfLine = value.slice(start).split("\n", 1)[0];
  if (!line.slice(prefix.length).trim() && !restOfLine.trim()) {
    return { from: lineStart, to: start, insert: "", select: [lineStart, lineStart] };
  }

  let next = prefix;
  if (item) {
    const [, indent, bullet, number, delimiter, space, task] = item;
    next = `${indent}${bullet ?? `${Number(number) + 1}${delimiter}`}${space}${task ? "[ ] " : ""}`;
  }
  const caret = start + 1 + next.length;
  return { from: start, to: start, insert: `\n${next}`, select: [caret, caret] };
}

export function indentLines(value: string, start: number, end: number, outdent: boolean): TextEdit | null {
  if (isInCodeBlock(value, start)) return null;

  const from = lineStartAt(value, start);
  const lastBreak = value.indexOf("\n", end > start && value[end - 1] === "\n" ? end - 1 : end);
  const to = lastBreak === -1 ? value.length : lastBreak;
  const lines = value.slice(from, to).split("\n");
  if (!lines.every((line) => !line.trim() || LIST_ITEM.test(line)) || !lines.some((line) => line.trim())) return null;

  const changed = lines.map((line) => {
    const item = line.match(LIST_ITEM);
    if (!item) return line;
    const width = (item[2] ?? `${item[3]}${item[4]}`).length + 1;
    if (!outdent) return `${" ".repeat(width)}${line}`;
    return line.slice(Math.min(width, line.length - line.trimStart().length));
  });
  const insert = changed.join("\n");
  if (insert === value.slice(from, to)) return null;

  const firstShift = changed[0].length - lines[0].length;
  const shift = insert.length - (to - from);
  const nextStart = Math.max(from, start + firstShift);
  return { from, to, insert, select: [nextStart, start === end ? nextStart : Math.max(nextStart, end + shift)] };
}
