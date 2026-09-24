import React from 'react';
import { marked } from 'marked';
import { CodeBlock } from './CodeBlock';

interface MarkdownRendererProps {
  content: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  if (!content) return null;

  marked.setOptions({
    gfm: true,
    breaks: true,
  });

  // Regex to extract fenced code blocks: ```lang\n...```
  const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  const elements: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let blockIndex = 0;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      const textBefore = content.substring(lastIndex, match.index);
      if (textBefore.trim()) {
        const rawHtml = marked.parse(textBefore) as string;
        elements.push(
          <div
            key={`md-text-${lastIndex}`}
            className="markdown-body"
            dangerouslySetInnerHTML={{ __html: rawHtml }}
          />
        );
      }
    }

    const language = match[1] || 'plaintext';
    const code = match[2].replace(/\n$/, '');

    elements.push(
      <CodeBlock
        key={`code-block-${blockIndex++}`}
        language={language}
        code={code}
        showLineNumbers={true}
      />
    );

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    const remainingText = content.substring(lastIndex);
    if (remainingText.trim()) {
      const rawHtml = marked.parse(remainingText) as string;
      elements.push(
        <div
          key={`md-text-${lastIndex}`}
          className="markdown-body"
          dangerouslySetInnerHTML={{ __html: rawHtml }}
        />
      );
    }
  }

  // If content was empty or didn't produce any elements but had whitespace
  if (elements.length === 0 && content.trim()) {
    const rawHtml = marked.parse(content) as string;
    return (
      <div
        className="markdown-body"
        dangerouslySetInnerHTML={{ __html: rawHtml }}
      />
    );
  }

  return <div className="space-y-3">{elements}</div>;
};
