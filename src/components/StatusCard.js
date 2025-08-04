import React from 'react';

const StatusCard = ({ title, status, value, description, trend = 'stable' }) => {
  const getStatusConfig = () => {
    switch (status.toLowerCase()) {
      case 'good':
        return {
          color: '#00ffff',
          bgGradient: 'from-cyan-500/20 to-blue-500/20',
          borderColor: 'border-cyan-500/50',
          shadowColor: 'shadow-cyan-500/20',
          textColor: 'text-cyan-400'
        };
      case 'fair':
        return {
          color: '#00ff00',
          bgGradient: 'from-green-500/20 to-emerald-500/20',
          borderColor: 'border-green-500/50',
          shadowColor: 'shadow-green-500/20',
          textColor: 'text-green-400'
        };
      case 'moderate':
        return {
          color: '#ffff00',
          bgGradient: 'from-yellow-500/20 to-amber-500/20',
          borderColor: 'border-yellow-500/50',
          shadowColor: 'shadow-yellow-500/20',
          textColor: 'text-yellow-400'
        };
      case 'poor':
        return {
          color: '#ff6600',
          bgGradient: 'from-orange-500/20 to-red-500/20',
          borderColor: 'border-orange-500/50',
          shadowColor: 'shadow-orange-500/20',
          textColor: 'text-orange-400'
        };
      case 'hazardous':
        return {
          color: '#ff0000',
          bgGradient: 'from-red-500/20 to-purple-500/20',
          borderColor: 'border-red-500/50',
          shadowColor: 'shadow-red-500/20',
          textColor: 'text-red-400'
        };
      default:
        return {
          color: '#6b7280',
          bgGradient: 'from-gray-500/20 to-gray-600/20',
          borderColor: 'border-gray-500/50',
          shadowColor: 'shadow-gray-500/20',
          textColor: 'text-gray-400'
        };
    }
  };

  const config = getStatusConfig();

  const getTrendIcon = () => {
    switch (trend) {
      case 'up': return '📈';
      case 'down': return '📉';
      default: return '➡️';
    }
  };

  return (
    <div className={`
      relative p-6 rounded-2xl backdrop-blur-md border transition-all duration-300 hover:scale-105
      bg-gradient-to-br ${config.bgGradient} ${config.borderColor} ${config.shadowColor}
      shadow-xl hover:shadow-2xl
    `}>
      {/* Glowing border effect */}
      <div 
        className="absolute inset-0 rounded-2xl opacity-20 blur-sm"
        style={{ 
          background: `linear-gradient(45deg, ${config.color}40, transparent)`,
        }}
      ></div>

      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-gray-300 uppercase tracking-wider">
            {title}
          </h3>
          <div className="flex items-center space-x-2">
            <span className="text-xs">{getTrendIcon()}</span>
            <div 
              className="w-3 h-3 rounded-full animate-pulse"
              style={{ 
                backgroundColor: config.color,
                boxShadow: `0 0 10px ${config.color}`
              }}
            ></div>
          </div>
        </div>

        {/* Status and Value */}
        <div className="mb-4">
          <div className={`text-2xl font-bold mb-1 ${config.textColor}`}>
            {status.toUpperCase()}
          </div>
          {value && (
            <div className="text-lg text-white font-semibold">
              {value}
            </div>
          )}
        </div>

        {/* Description */}
        {description && (
          <p className="text-sm text-gray-400 leading-relaxed">
            {description}
          </p>
        )}

        {/* Decorative elements */}
        <div className="absolute top-2 right-2 w-16 h-16 opacity-10">
          <div 
            className="w-full h-full rounded-full"
            style={{ 
              background: `radial-gradient(circle, ${config.color}40, transparent)`
            }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default StatusCard;
