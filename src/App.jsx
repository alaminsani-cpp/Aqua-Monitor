// App.jsx
import React, { useState, useEffect } from 'react';
import Header from './component/header';
import Sidebar from './component/sidebar';
import HistoricalData from './component/hdata';
import Reports from './component/reports';
import Dashboard from './component/dashboard';
import Chatbot from './component/chatbot';
import Forum from './component/forum';
import Actions from './component/action';
import SessionPlanner from './component/sessionplanner';
import AlertAndLogs from './component/alertandlogs';


const App = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth >= 1024) {
        setSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const closeSidebar = () => setSidebarOpen(false);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard/>;
      case 'monitoring':
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-800 mb-2">Already in Live Monitoring mode.</h2>
            </div>
          </div>
        );
      case 'historical':
        return <HistoricalData />;
      case 'chatbot':
        return <Chatbot/>;
      case 'alerts':
        return <AlertAndLogs/>;
      case 'reports':
        return <Reports/>;
      case 'forum':
        return <Forum />;
      case 'actions':
        return <Actions />;
      case 'session-planner':
        return <SessionPlanner />;
      case 'settings':
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-800 mb-2">Settings</h2>
              <p className="text-xl text-gray-500">Coming Soon</p>
            </div>
          </div>
        );
      case 'support':
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-800 mb-2">Help & Support</h2>
              <p className="text-xl text-gray-500">Coming Soon</p>
            </div>
          </div>
        );
      default:
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-800 mb-2">Dashboard</h2>
              <p className="text-xl text-gray-500">Coming Soon</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="h-screen bg-gray-50 overflow-hidden">
      <Header toggleSidebar={toggleSidebar} isMobile={isMobile} />
      
      <div className="flex h-[calc(100vh-57px)] overflow-hidden">
        <Sidebar
          isOpen={sidebarOpen}
          closeSidebar={closeSidebar}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isMobile={isMobile}
        />
        
        <main className="flex-1 overflow-y-auto lg:ml-64">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;