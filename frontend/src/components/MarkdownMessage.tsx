import React, { useState } from 'react';
import { marked } from 'marked';
import { Copy, Check } from 'lucide-react';

interface MarkdownMessageProps {
  content: string;
}

export const MarkdownMessage: React.FC<MarkdownMessageProps> = ({ content }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopyCode = (code: string, index: number) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  marked.setOptions({
    gfm: true,
    breaks: true,
  });

  const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let codeBlockCounter = 0;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      const textBefore = content.substring(lastIndex, match.index);
      const parsedHtml = marked.parse(textBefore) as string;
      parts.push(
        <div
          key={`text-${lastIndex}`}
          className="markdown-content text-zinc-200 text-sm leading-relaxed"
          dangerouslySetInnerHTML={{ __html: parsedHtml }}
        />
      );
    }

    const lang = match[1] || 'code';
    const code = match[2].replace(/\n$/, '');
    const blockId = codeBlockCounter++;

    parts.push(
      <div
        key={`code-${match.index}`}
        className="my-3 rounded-xl overflow-hidden border border-[#2b2b3b] bg-[#0c0c12] shadow-md"
      >
        <div className="flex items-center justify-between px-3.5 py-1.5 bg-[#14141d] border-b border-[#242432] text-xs text-zinc-400 font-mono">
          <span className="text-[11px] font-semibold text-indigo-300 uppercase">{lang}</span>
          <button
            onClick={() => handleCopyCode(code, blockId)}
            className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded hover:bg-[#20202e] text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            {copiedIndex === blockId ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                <span className="text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
        <pre className="p-4 text-xs font-mono text-zinc-200 overflow-x-auto leading-relaxed bg-[#08080d]">
          <code>{code}</code>
        </pre>
      </div>
    );

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    const remainingText = content.substring(lastIndex);
    const parsedHtml = marked.parse(remainingText) as string;
    parts.push(
      <div
        key={`text-${lastIndex}`}
        className="markdown-content text-zinc-200 text-sm leading-relaxed"
        dangerouslySetInnerHTML={{ __html: parsedHtml }}
      />
    );
  }

  return <div className="space-y-2">{parts}</div>;
};
