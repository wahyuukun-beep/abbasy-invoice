import React, { useState, useEffect } from 'react';
import { PageRoute } from '../../types';
import { Sidebar } from './Sidebar';
import { TopNavbar } from './TopNavbar';

interface AppLayoutProps {
  currentRoute: PageRoute;
  onRouteChange: (route: PageRoute) => void;
  invoiceCount?: number;
  businessName?: string;
  children: React.ReactNode;
}

const LS_SIDEBAR_COLLAPSED = 'abbasy_sidebar_collapsed_v1';

export const AppLayout: React.FC<AppLayoutProps> = ({
  currentRoute,
  onRouteChange,
  invoiceCount,
  businessName,
  children,
}) => {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(LS_SIDEBAR_COLLAPSED) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LS_SIDEBAR_COLLAPSED, String(isSidebarCollapsed));
    } catch {
      // ignore storage errors
    }
  }, [isSidebarCollapsed]);

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#1E293B] flex flex-col font-sans">
      {/* Sidebar Navigation */}
      <Sidebar
        currentRoute={currentRoute}
        onRouteChange={onRouteChange}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        invoiceCount={invoiceCount}
        businessName={businessName}
      />

      {/* Main Content Wrapper */}
      <div
        className={`flex flex-col min-h-screen transition-[padding] duration-200 ease-in-out ${
          isSidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-60'
        }`}
      >
        {/* Top Navigation Bar */}
        <TopNavbar
          currentRoute={currentRoute}
          onRouteChange={onRouteChange}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
        />

        {/* Page Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
