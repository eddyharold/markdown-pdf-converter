export const SAMPLE_MARKDOWN = `# Quarterly report

This example shows what you can write. Edit it on the left: the preview follows.

## Text

Use **bold**, *italic*, \`code\` and [links](https://www.markdownguide.org/basic-syntax/).

- Lists for quick points
- [x] Checkboxes for things done
- [ ] And things left to do

> [!TIP]
> Boxes like this one draw attention to what matters.

## Table

| Product | Units | Revenue |
|:--------|------:|--------:|
| Basic   |   120 | $1,200  |
| Pro     |    45 | $2,250  |

## Diagram

\`\`\`mermaid
flowchart LR
  A[Write] --> B[Check] --> C[Save as PDF]
\`\`\`

## Formula

$$
growth = \\frac{new - old}{old} \\times 100
$$

~~~

## Code

The line with three tildes above started a new page.

\`\`\`javascript
function greet(name) {
  return \`Hello, \${name}!\`;
}
\`\`\`
`;

export const MARKDOWN_EDITOR_ID = "markdown-editor";

export const MARKDOWN_EDITOR_PLACEHOLDER = `Type Markdown, paste from Word or Google Docs, or drop a file or pictures anywhere on the page.`;
