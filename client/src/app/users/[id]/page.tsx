'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import QuestionCard from '@/components/QuestionCard';
import dayjs from 'dayjs';
import toast from 'react-hot-toast';

interface User {
  id: number;
  username: string;
  email: string;
  avatar?: string;
  questionCount: number;
  answerCount: number;
  acceptedAnswerCount: number;
  createdAt: string;
}

interface Question {
  id: number;
  title: string;
  content: string;
  viewCount: number;
  answerCount: number;
  createdAt: string;
  user: { id: number; username: string };
  tags: { id: number; name: string }[];
}

export default function UserProfilePage() {
  const params = useParams();
  const { user: currentUser } = useAuthStore();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'questions' | 'answers'>('questions');

  const userId = params.id as string;
  const isOwnProfile = currentUser?.id === parseInt(userId);

  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/users/${userId}`);
        setUser(response.data);
      } catch (error) {
        console.error('Failed to fetch user:', error);
        toast.error('加载失败');
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchUser();
    }
  }, [userId]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-primary"></div>
            <p className="mt-2 text-gray-600">加载中...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">用户不存在</h2>
          <Link href="/" className="text-primary hover:text-primary/80">
            返回首页
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm border p-8 mb-8">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center">
              <span className="text-4xl font-bold text-primary">
                {user.username.charAt(0).toUpperCase()}
              </span>
            </div>

            <div className="flex-1 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                <h1 className="text-2xl font-bold text-gray-900">{user.username}</h1>
                {isOwnProfile && (
                  <span className="px-2 py-0.5 bg-blue-100 text-primary text-xs rounded">
                    本人
                  </span>
                )}
              </div>

              <p className="text-gray-500 text-sm mb-4">
                注册于 {dayjs(user.createdAt).format('YYYY年MM月DD日')}
              </p>

              <div className="flex items-center justify-center md:justify-start gap-8">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">{user.questionCount}</p>
                  <p className="text-sm text-gray-500">提问</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">{user.answerCount}</p>
                  <p className="text-sm text-gray-500">回答</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">{user.acceptedAnswerCount}</p>
                  <p className="text-sm text-gray-500">采纳</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('questions')}
              className={`px-6 py-3 font-medium transition-colors ${
                activeTab === 'questions'
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              我的提问 ({user.questionCount})
            </button>
            <button
              onClick={() => setActiveTab('answers')}
              className={`px-6 py-3 font-medium transition-colors ${
                activeTab === 'answers'
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              我的回答 ({user.answerCount})
            </button>
          </div>

          <div className="p-6">
            {activeTab === 'questions' ? (
              <div className="space-y-4">
                {user.questionCount === 0 ? (
                  <div className="text-center py-8">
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
                        d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <p className="text-gray-500">
                      {isOwnProfile ? '你还没有发布任何问题' : '该用户还没有发布任何问题'}
                    </p>
                    {isOwnProfile && (
                      <Link
                        href="/questions/new"
                        className="inline-block mt-4 text-primary hover:text-primary/80 font-medium"
                      >
                        去提问
                      </Link>
                    )}
                  </div>
                ) : (
                  <p className="text-gray-500">
                    提问列表功能开发中...
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {user.answerCount === 0 ? (
                  <div className="text-center py-8">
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
                    <p className="text-gray-500">
                      {isOwnProfile ? '你还没有回答任何问题' : '该用户还没有回答任何问题'}
                    </p>
                  </div>
                ) : (
                  <p className="text-gray-500">
                    回答列表功能开发中...
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
