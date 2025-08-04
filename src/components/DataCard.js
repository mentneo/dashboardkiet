import React from 'react';

const DataCard = ({ title, value, unit, icon, status = 'normal' }) => {
  const getStatusColor = () => {
    switch (status) {
      case 'good': return 'bg-green-100 border-green-200 dark:bg-green-900 dark:border-green-700';
      case 'warning': return 'bg-yellow-100 border-yellow-200 dark:bg-yellow-900 dark:border-yellow-700';
      case 'danger': return 'bg-red-100 border-red-200 dark:bg-red-900 dark:border-red-700';
      default: return 'bg-white border-gray-200 dark:bg-gray-800 dark:border-gray-700';
    }
  };

  const getStatusBadge = () => {
    const badgeClass = status === 'good' ? 'bg-green-500' : 
                      status === 'warning' ? 'bg-yellow-500' : 
                      status === 'danger' ? 'bg-red-500' : 'bg-gray-500';
    
    return <div className={`w-3 h-3 rounded-full ${badgeClass} animate-pulse`}></div>;
  };

  return (
    <div className={`p-6 rounded-lg border-2 ${getStatusColor()} transition-all duration-300 hover:shadow-lg`}>
      <div className="flex items-center justify-between mb-4">
        <div className="text-2xl">{icon}</div>
        {getStatusBadge()}
      </div>
      <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">{title}</h3>
      <div className="flex items-baseline">
        <span className="text-3xl font-bold text-gray-900 dark:text-white">
          {value !== null ? value : '--'}
        </span>
        <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">{unit}</span>
      </div>
    </div>
  );
};

export default DataCard;
