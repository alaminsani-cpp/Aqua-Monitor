// Sidebar.jsx
import React from "react";
import {
  Home,
  Activity,
  Database,
  Bell,
  FileText,
  Settings,
  HelpCircle,
  X,
  MessageSquare,
  Calculator
} from "lucide-react";

const Sidebar = ({ isOpen, closeSidebar, activeTab, setActiveTab, isMobile }) => {
  const menuItems = [
    { id: "dashboard", icon: Home, label: "Dashboard" },
    { id: "monitoring", icon: Activity, label: "Live Monitoring" },
    { id: "historical", icon: Database, label: "Historical Data" },
    { id: "chatbot", icon: Database, label: "Chatbot" },
    { id: "forum", icon: MessageSquare, label: "Forum" },
    { id: "actions", icon: Settings, label: "Automated Actions" },
    { id: "session-planner", icon: Calculator, label: "Session Planner" },
    { id: "alerts", icon: Bell, label: "Alerts & Logs" },
    { id: "reports", icon: FileText, label: "Reports" },
    { id: "settings", icon: Settings, label: "Settings" },
    { id: "support", icon: HelpCircle, label: "Help & Support" },
  ];

  const handleMenuClick = (id) => {
    setActiveTab(id);
    if (isMobile) closeSidebar();
  };

  return (
    <>
      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-screen bg-white border-r border-gray-200 shadow-lg z-50 transform transition-transform duration-300 w-64
        ${isOpen ? "translate-x-0" : "-translate-x-full"} 
        lg:translate-x-0 lg:top-[57px]`}
      >
        <div className="flex flex-col h-full">
          {/* Mobile header */}
          {isMobile && (
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 10V3L4 14h7v7l9-11h-7z"
                    />
                  </svg>
                </div>
                <span className="font-bold text-gray-800">AquaFarm Pro</span>
              </div>
              <button
                onClick={closeSidebar}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          )}

          {/* Menu items */}
          <nav className="flex-1 overflow-y-auto p-4">
            <ul className="space-y-2">
              {menuItems.map((item, index) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <li key={item.id} className={index === 0 ? "mt-4" : ""}>
                    <button
                      onClick={() => handleMenuClick(item.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                        isActive
                          ? "bg-blue-50 text-blue-600 font-medium"
                          : "text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      <Icon
                        className={`w-5 h-5 ${
                          isActive ? "text-blue-600" : "text-gray-500"
                        }`}
                      />
                      <span>{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;