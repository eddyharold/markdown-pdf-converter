let mermaidInitialized = false;

export async function getMermaid() {
  const mod = await import("mermaid");
  const mermaid = mod.default;
  if (!mermaidInitialized) {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      suppressErrorRendering: true,
      theme: "default",
      fontSize: 14,
    });
    mermaidInitialized = true;
  }
  return mermaid;
}
