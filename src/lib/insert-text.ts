export function insertText(editor: HTMLTextAreaElement, text: string, onChange: (value: string) => void) {
  editor.focus();
  const isDone =
    document.activeElement === editor && (text ? document.execCommand("insertText", false, text) : document.execCommand("delete"));
  if (!isDone) {
    editor.setRangeText(text, editor.selectionStart, editor.selectionEnd, "end");
    onChange(editor.value);
  }
}

export function onOwnLines(text: string, before: string, after: string): string {
  const lead = !before || before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
  const trail = !after || after.startsWith("\n\n") ? "" : after.startsWith("\n") ? "\n" : "\n\n";
  return `${lead}${text}${trail}`;
}
