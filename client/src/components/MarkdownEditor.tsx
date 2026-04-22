'use client';

import dynamic from 'next/dynamic';
import { useMemo } from 'react';
import 'react-markdown-editor-lite/lib/index.css';

const MdEditor = dynamic(
  () => import('react-markdown-editor-lite'),
  { ssr: false }
);

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { createSimpleCodeRenderer } from '@/utils/markdown';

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
  const simpleCodeRenderer = useMemo(() => createSimpleCodeRenderer(), []);

  const renderHTML = useMemo(() => {
    return (text: string) => (
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code: simpleCodeRenderer,
        }}
      >
        {text}
      </ReactMarkdown>
    );
  }, [simpleCodeRenderer]);

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden">
      <MdEditor
        value={value}
        style={{ height }}
        renderHTML={renderHTML}
        onChange={({ text }) => onChange(text)}
        placeholder={placeholder}
      />
    </div>
  );
}
