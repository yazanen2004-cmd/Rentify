import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import { cn } from '../utils';
import { useLang } from '../context/LangContext';

export default function MainLayout({ children }) {
  const { isRTL } = useLang();
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsCollapsed(true);
      } else {
        setIsCollapsed(false);
      }
    };
    
    // Initial check
    handleResize();

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  return (
    <div className="min-h-screen bg-[#f4f6fb] dark:bg-[#0f1117] flex" dir={isRTL ? 'rtl' : 'ltr'}>
      <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
      
      <div 
        className={cn(
          "flex-1 flex flex-col min-h-screen transition-all duration-300 ease-in-out w-full",
          isCollapsed ? "md:ml-20" : "md:ml-64",
          "ml-0" // Mobile 
        )}
      >
        <Header isSidebarCollapsed={isCollapsed} toggleSidebar={toggleSidebar} />
        
        {/* Main Content Area */}
        <main className="flex-1 mt-16 pb-12">
          {children}
        </main>
      </div>
    </div>
  );
}
