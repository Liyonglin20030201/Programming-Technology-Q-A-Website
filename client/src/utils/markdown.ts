import { useMemo } from 'react';
import hljs from 'highlight.js';

export function createCodeRenderer() {
  return function CodeComponent({ node, inline, className, children, ...props }: any) {
    const match = /language-(\w+)/.exec(className || '');
    
    if (inline) {
      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    }

    const codeString = String(children).replace(/\n$/, '');
    
    let highlightedCode: string;
    let detectedLanguage: string | undefined;
    
    if (match && hljs.getLanguage(match[1])) {
      try {
        highlightedCode = hljs.highlight(codeString, { language: match[1] }).value;
        detectedLanguage = match[1];
      } catch {
        highlightedCode = hljs.highlightAuto(codeString).value;
        detectedLanguage = hljs.highlightAuto(codeString).language;
      }
    } else {
      const autoHighlight = hljs.highlightAuto(codeString);
      highlightedCode = autoHighlight.value;
      detectedLanguage = autoHighlight.language;
    }

    return (
      <pre className={`hljs ${detectedLanguage ? `language-${detectedLanguage}` : ''}`}>
        <code
          className={className}
          dangerouslySetInnerHTML={{ __html: highlightedCode }}
          {...props}
        />
      </pre>
    );
  };
}

export function useCodeRenderer() {
  return useMemo(() => createCodeRenderer(), []);
}

export function createSimpleCodeRenderer() {
  return function SimpleCodeComponent({ node, inline, className, children, ...props }: any) {
    const match = /language-(\w+)/.exec(className || '');
    
    if (inline) {
      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    }

    return (
      <pre className="bg-gray-900 text-white p-4 rounded-lg overflow-x-auto">
        <code className={className} {...props}>
          {children}
        </code>
      </pre>
    );
  };
}
