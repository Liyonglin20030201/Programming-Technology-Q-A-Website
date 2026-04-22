'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import QuestionCard from '@/components/QuestionCard';
import api from '@/services/api';
import Link from 'next/link';

interface Tag {
  id: number;
  name: string;
  questionCount: number;
}

interface Question {
  id: number;
  title: string;
  content: string;
  viewCount: number;
  answerCount: number;
  createdAt: string;
  user: { id: number; username: string };
  tags: Tag[];
}

export default function HomePage() {
  const searchParams = useSearchParams();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 10;

  const searchQuery = searchParams.get('search');
  const tagFilter = searchParams.get('tag');

  useEffect(() => {
    const fetchQuestions = async () => {
      setLoading(true);
      try {
        const params: Record<string, string | number> = { page, limit };
        if (searchQuery) params.search = searchQuery;
        if (tagFilter) params.tag = tagFilter;

        const response = await api.get('/questions', { params });
        setQuestions(response.data.data);
        setTotal(response.data.total);
      } catch (error) {
        console.error('Failed to fetch questions:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [searchQuery, tagFilter, page]);

  useEffect(() => {
    const fetchTags = async () => {
      try {
        const response = await api.get('/tags');
        setTags(response.data.slice(0, 10));
      } catch (error) {
        console.error('Failed to fetch tags:', error);
      }
    };

    fetchTags();
  }, []);

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-900">
              {searchQuery
                ? `搜索结果: "${searchQuery}"`
                : tagFilter
                ? `标签: ${tagFilter}`
                : '最新问题'}
            </h1>
            <Link
              href="/questions/new"
              className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
            >
              我要提问
            </Link>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-lg shadow-sm border p-4 animate-pulse">
                  <div className="h-6 bg-gray-200 rounded w-3/4 mb-3"></div>
                  <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          ) : questions.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow-sm border">
              <svg
                className="w-16 h-16 mx-auto text-gray-300 mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <h3 className="text-lg font-medium text-gray-900 mb-2">暂无问题</h3>
              <p className="text-gray-500 mb-4">
                {searchQuery ? '没有找到相关问题，请尝试其他关键词' : '快来提问吧！'}
              </p>
              <Link
                href="/questions/new"
                className="text-primary hover:text-primary/80 font-medium"
              >
                发布第一个问题
              </Link>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {questions.map((question) => (
                  <QuestionCard key={question.id} question={question} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex justify-center items-center space-x-2 mt-8">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    上一页
                  </button>
                  <span className="text-gray-600">
                    第 {page} 页，共 {totalPages} 页
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    下一页
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        <div className="w-full lg:w-64">
          <div className="bg-white rounded-lg shadow-sm border p-4">
            <h3 className="font-semibold text-gray-900 mb-4">热门标签</h3>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <Link
                  key={tag.id}
                  href={`/?tag=${encodeURIComponent(tag.name)}`}
                  className={`px-2 py-1 text-xs rounded ${
                    tagFilter === tag.name
                      ? 'bg-primary text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  } transition-colors`}
                >
                  {tag.name} ({tag.questionCount})
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
