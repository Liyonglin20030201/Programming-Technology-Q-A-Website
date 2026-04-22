'use client';

import Link from 'next/link';
import { useAuthStore } from '@/stores/authStore';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import SearchBar from './SearchBar';

interface HeaderMobileProps {
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
}

export default function HeaderMobile({ menuOpen, setMenuOpen }: HeaderMobileProps) {
  const { user, logout, token } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/');
    setMenuOpen(false);
  };

  return (
    <div className="md:hidden">
      <button
        onClick={() => setMenuOpen(!menuOpen)}
        className="p-2 text-gray-600"
        aria-label={menuOpen ? '关闭菜单' : '打开菜单'}
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          {menuOpen ? (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          ) : (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          )}
        </svg>
      </button>

      {menuOpen && (
        <div className="absolute left-0 right-0 top-16 bg-white border-b shadow-lg z-40">
          <div className="container mx-auto px-4 py-4">
            <SearchBar />
            <nav className="mt-4 space-y-1">
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
              >
                首页
              </Link>
              
              {token ? (
                <>
                  <Link
                    href="/questions/new"
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2 text-primary font-medium hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    提问
                  </Link>
                  <Link
                    href={`/users/${user?.id}`}
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    个人主页
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    退出登录
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    登录
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2 text-primary font-medium hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    注册
                  </Link>
                </>
              )}
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}
