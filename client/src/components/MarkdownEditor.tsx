'use client';

import dynamic from 'next/dynamic';
import 'react-markdown-editor-lite/lib/index.css';

const MdEditor = dynamic(
  () => import('react-markdown-editor-lite'),
  { ssr: false }
);

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useEffect, useState } from 'react';

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  height?: string;
}

export default function MarkdownEditor({
  value,
  onChange,
  placeholder = '请输入内容...',
  height = '400px',
}: MarkdownEditorProps) {
  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden">
      <MdEditor
        value={value}
        style={{ height }}
        renderHTML={(text) => (
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              code({ node, inline, className, children, ...props }: any) {
                const match = /language-(\w+)/.exec(className || '');
                return (
                  <code className={className} {...props}>
                    {children}
                  </code>
                );
              },
            }}
          >
            {text}
          </ReactMarkdown>
        )}
        onChange={({ text }) => onChange(text)}
        placeholder={placeholder}
      />
    </div>
  );
}
