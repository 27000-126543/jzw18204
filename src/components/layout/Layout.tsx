import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useAppStore } from '../../store/useAppStore';
import { useEffect } from 'react';

interface LayoutProps {
  children?: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { loadAllData, loading, error, clearError } = useAppStore();

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          {error && (
            <div className="mx-6 mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center justify-between">
              <span>{error}</span>
              <button
                onClick={clearError}
                className="text-sm text-red-500 hover:text-red-700"
              >
                关闭
              </button>
            </div>
          )}
          {loading && (
            <div className="mx-6 mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg text-blue-700">
              加载中...
            </div>
          )}
          <div className="p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
