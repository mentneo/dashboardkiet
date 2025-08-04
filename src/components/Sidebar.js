import React, { useState } from 'react';

const Sidebar = ({ currentPage = 'dashboard', onPageChange }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const menuItems = [
    { id: 'dashboard', icon: '📊', label: 'Dashboard' },
    { id: 'analytics', icon: '📈', label: 'Analytics' },
    { id: 'sensors', icon: '🔬', label: 'Sensors' },
    { id: 'alerts', icon: '🚨', label: 'Alerts' },
    { id: 'reports', icon: '📋', label: 'Reports' },
    { id: 'settings', icon: '⚙️', label: 'Settings' },
  ];

  const handlePageClick = (pageId) => {
    if (onPageChange) {
      onPageChange(pageId);
    }
  };

  return (
    <div 
      className={`
        fixed left-0 top-0 h-full z-40 transition-all duration-300 ease-in-out
        ${isExpanded ? 'w-64' : 'w-20'}
        bg-gray-900/80 backdrop-blur-xl border-r border-gray-700/50
      `}
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
    >
      {/* Logo */}
      <div className="flex items-center justify-center h-16 border-b border-gray-700/50">
        <div className="w-10 h-10 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg flex items-center justify-center shadow-lg shadow-cyan-500/30">
          <span className="text-white font-bold text-lg">K</span>
        </div>
        {isExpanded && (
          <span className="ml-3 text-white font-semibold text-lg opacity-0 animate-fade-in">
            KIET
          </span>
        )}
      </div>

      {/* Navigation Menu */}
      <nav className="mt-8">
        <div className="px-4 mb-4">
          {isExpanded && (
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider opacity-0 animate-fade-in">
              Navigation
            </h3>
          )}
        </div>
        
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => handlePageClick(item.id)}
            className={`
              w-full flex items-center px-4 py-3 text-left transition-all duration-200
              ${currentPage === item.id 
                ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border-r-2 border-cyan-500 text-cyan-400' 
                : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
              }
              group relative
            `}
          >
            <span className="text-xl">{item.icon}</span>
            {isExpanded && (
              <span className="ml-3 font-medium opacity-0 animate-fade-in">
                {item.label}
              </span>
            )}
            
            {/* Tooltip for collapsed state */}
            {!isExpanded && (
              <div className="absolute left-16 px-2 py-1 bg-gray-800 text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50">
                {item.label}
              </div>
            )}
            
            {/* Active indicator glow */}
            {currentPage === item.id && (
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-cyan-500 to-blue-500 shadow-lg shadow-cyan-500/50"></div>
            )}
          </button>
        ))}
      </nav>

      {/* Bottom section */}
      <div className="absolute bottom-4 left-0 right-0 px-4">
        <div className="flex items-center justify-center p-2 bg-gray-800/50 rounded-lg border border-gray-700/50">
          <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
            <span className="text-white text-sm">👤</span>
          </div>
          {isExpanded && (
            <div className="ml-3 opacity-0 animate-fade-in">
              <p className="text-sm text-white font-medium">Admin</p>
              <p className="text-xs text-gray-400">Online</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
