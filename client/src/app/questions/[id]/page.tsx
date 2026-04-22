'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import MarkdownEditor from '@/components/MarkdownEditor';
import dayjs from 'dayjs';
import toast from 'react-hot-toast';

interface User {
  id: number;
  username: string;
}

interface Tag {
  id: number;
  name: string;
}

interface Question {
  id: number;
  title: string;
  content: string;
  viewCount: number;
  answerCount: number;
  createdAt: string;
  user: User;
  userId: number;
  tags: Tag[];
}

interface Answer {
  id: number;
  content: string;
  isAccepted: boolean;
  createdAt: string;
  user: User;
  userId: number;
  questionId: number;
}

export default function QuestionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, token } = useAuthStore();
  const [question, setQuestion] = useState<Question | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [loading, setLoading] = useState(true);
  const [answerContent, setAnswerContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const questionId = params.id as string;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [questionRes, answersRes] = await Promise.all([
          api.get(`/questions/${questionId}`),
          api.get(`/answers/question/${questionId}`),
        ]);
        setQuestion(questionRes.data);
        setAnswers(answersRes.data);
      } catch (error) {
        console.error('Failed to fetch question:', error);
        toast.error('加载失败');
      } finally {
        setLoading(false);
      }
    };

    if (questionId) {
      fetchData();
    }
  }, [questionId]);

  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!token) {
      toast.error('请先登录');
      router.push('/login');
      return;
    }

    if (!answerContent.trim()) {
      toast.error('请输入回答内容');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/answers', {
        content: answerContent,
        questionId: parseInt(questionId),
      });
      toast.success('回答发布成功');
      setAnswerContent('');
      
      const answersRes = await api.get(`/answers/question/${questionId}`);
      setAnswers(answersRes.data);
      
      const questionRes = await api.get(`/questions/${questionId}`);
      setQuestion(questionRes.data);
    } catch (error) {
      console.error('Failed to submit answer:', error);
      toast.error('发布失败，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAcceptAnswer = async (answerId: number) => {
    if (!token) {
      toast.error('请先登录');
      return;
    }

    try {
      await api.post(`/answers/${answerId}/accept`);
      toast.success('采纳成功');
      
      const answersRes = await api.get(`/answers/question/${questionId}`);
      setAnswers(answersRes.data);
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || '采纳失败';
      toast.error(errorMessage);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-3/4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="bg-white rounded-lg shadow-sm border p-6 min-h-48"></div>
        </div>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">问题不存在</h2>
          <Link href="/" className="text-primary hover:text-primary/80">
            返回首页
          </Link>
        </div>
      </div>
    );
  }

  const isQuestionOwner = user?.id === question.userId;
  const hasAcceptedAnswer = answers.some((a) => a.isAccepted);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-primary">
            首页
          </Link>
          <span>/</span>
          <span className="text-gray-900 truncate">{question.title}</span>
        </nav>

        <h1 className="text-2xl font-bold text-gray-900 mb-4">{question.title}</h1>

        <div className="flex items-center justify-between text-sm text-gray-500 mb-6">
          <div className="flex items-center space-x-4">
            <Link href={`/users/${question.user.id}`} className="flex items-center space-x-2 hover:text-primary">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium">
                  {question.user.username.charAt(0).toUpperCase()}
                </span>
              </div>
              <span>{question.user.username}</span>
            </Link>
            <span>{dayjs(question.createdAt).format('YYYY-MM-DD HH:mm')}</span>
          </div>
          <div className="flex items-center space-x-4">
            <span>{question.viewCount} 浏览</span>
            <span>{question.answerCount} 回答</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {question.tags.map((tag) => (
            <Link
              key={tag.id}
              href={`/?tag=${encodeURIComponent(tag.name)}`}
              className="px-3 py-1 bg-blue-100 text-primary text-sm rounded hover:bg-blue-200 transition-colors"
            >
              {tag.name}
            </Link>
          ))}
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
          <MarkdownRenderer content={question.content} />
        </div>

        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">
            {answers.length} 个回答
          </h2>

          {answers.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
              <svg
                className="w-12 h-12 mx-auto text-gray-300 mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
              <p className="text-gray-500">暂无回答，快来抢沙发吧！</p>
            </div>
          ) : (
            <div className="space-y-4">
              {answers.map((answer) => (
                <div
                  key={answer.id}
                  className={`bg-white rounded-lg shadow-sm border p-6 ${
                    answer.isAccepted ? 'accepted-answer' : ''
                  }`}
                >
                  {answer.isAccepted && (
                    <div className="flex items-center space-x-2 text-green-600 mb-4">
                      <svg
                        className="w-5 h-5"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span className="font-medium">已采纳</span>
                    </div>
                  )}

                  <MarkdownRenderer content={answer.content} />

                  <div className="flex items-center justify-between mt-6 pt-4 border-t">
                    <div className="flex items-center space-x-2">
                      <Link href={`/users/${answer.user.id}`} className="flex items-center space-x-2 hover:text-primary">
                        <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center">
                          <span className="text-xs font-medium">
                            {answer.user.username.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <span className="text-sm text-gray-700">{answer.user.username}</span>
                      </Link>
                      <span className="text-sm text-gray-500">
                        {dayjs(answer.createdAt).format('YYYY-MM-DD HH:mm')}
                      </span>
                    </div>

                    {isQuestionOwner && !answer.isAccepted && !hasAcceptedAnswer && (
                      <button
                        onClick={() => handleAcceptAnswer(answer.id)}
                        className="px-4 py-1.5 bg-green-100 text-green-700 text-sm rounded hover:bg-green-200 transition-colors"
                      >
                        采纳答案
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {token ? '我来回答' : '登录后回答'}
          </h3>

          {token ? (
            <form onSubmit={handleSubmitAnswer}>
              <MarkdownEditor
                value={answerContent}
                onChange={setAnswerContent}
                placeholder="请输入您的回答内容，支持 Markdown 格式..."
                height="300px"
              />
              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-primary text-white px-6 py-2.5 rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {submitting ? '发布中...' : '发布回答'}
                </button>
              </div>
            </form>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">登录后即可发布回答</p>
              <Link
                href="/login"
                className="bg-primary text-white px-6 py-2.5 rounded-lg font-medium hover:bg-primary/90 transition-colors"
              >
                立即登录
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
