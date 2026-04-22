'use client';

import Link from 'next/link';
import { useAuthStore } from '@/stores/authStore';
import { useRouter, usePathname } from 'next/navigation';
import { useState } from 'react';
import SearchBar from './SearchBar';

export default function HeaderPC() {
  const { user, logout, token } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    logout();
    router.push('/');
    setDropdownOpen(false);
  };

  return (
    <div className="hidden md:flex items-center space-x-6">
      <SearchBar />
      
      <Link
        href="/"
        className={`text-sm font-medium ${
          pathname === '/' ? 'text-primary' : 'text-gray-600 hover:text-primary'
        }`}
      >
        首页
      </Link>

      {token ? (
        <>
          <Link
            href="/questions/new"
            className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            提问
          </Link>
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              onBlur={() => setTimeout(() => setDropdownOpen(false), 200)}
              className="flex items-center space-x-2 text-gray-700 hover:text-primary"
            >
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium">
                  {user?.username?.charAt(0).toUpperCase()}
                </span>
              </div>
              <span className="text-sm font-medium">{user?.username}</span>
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border py-1 z-50">
                <Link
                  href={`/users/${user?.id}`}
                  onClick={() => setDropdownOpen(false)}
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  个人主页
                </Link>
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                >
                  退出登录
                </button>
              </div>
            )}
          </div>
        </>
      ) : (
        <>
          <Link
            href="/login"
            className="text-sm font-medium text-gray-600 hover:text-primary"
          >
            登录
          </Link>
          <Link
            href="/register"
            className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            注册
          </Link>
        </>
      )}
    </div>
  );
}
