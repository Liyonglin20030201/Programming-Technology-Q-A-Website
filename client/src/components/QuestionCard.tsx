import Link from 'next/link';
import dayjs from 'dayjs';

interface Tag {
  id: number;
  name: string;
}

interface User {
  id: number;
  username: string;
}

interface Question {
  id: number;
  title: string;
  content: string;
  viewCount: number;
  answerCount: number;
  createdAt: string;
  user: User;
  tags: Tag[];
}

interface QuestionCardProps {
  question: Question;
}

export default function QuestionCard({ question }: QuestionCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border p-4 hover:shadow-md transition-shadow">
      <Link href={`/questions/${question.id}`}>
        <h3 className="text-lg font-semibold text-gray-900 hover:text-primary mb-2 line-clamp-2">
          {question.title}
        </h3>
      </Link>

      <p className="text-gray-600 text-sm mb-3 line-clamp-2">
        {question.content.replace(/[#*`]/g, '').substring(0, 150)}...
      </p>

      <div className="flex flex-wrap gap-2 mb-3">
        {question.tags.map((tag) => (
          <Link
            key={tag.id}
            href={`/?tag=${encodeURIComponent(tag.name)}`}
            className="px-2 py-1 bg-blue-100 text-primary text-xs rounded hover:bg-blue-200 transition-colors"
          >
            {tag.name}
          </Link>
        ))}
      </div>

      <div className="flex items-center justify-between text-sm text-gray-500">
        <div className="flex items-center space-x-4">
          <span className="flex items-center space-x-1">
            <svg
              className="w-4 h-4"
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
            <span>{question.answerCount} 回答</span>
          </span>
          <span className="flex items-center space-x-1">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
              />
            </svg>
            <span>{question.viewCount} 浏览</span>
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <Link href={`/users/${question.user.id}`} className="hover:text-primary">
            {question.user.username}
          </Link>
          <span>•</span>
          <span>{dayjs(question.createdAt).format('YYYY-MM-DD HH:mm')}</span>
        </div>
      </div>
    </div>
  );
}
