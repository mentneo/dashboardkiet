import React from 'react';

const CircularGauge = ({ 
  title, 
  value, 
  unit, 
  max = 100, 
  color = '#00ffff', 
  icon = '🌡️',
  status = 'good' 
}) => {
  const percentage = Math.min((value / max) * 100, 100);
  const circumference = 2 * Math.PI * 45;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const getStatusColor = () => {
    switch (status) {
      case 'good': return '#00ffff';
      case 'fair': return '#00ff00';
      case 'moderate': return '#ffff00';
      case 'poor': return '#ff6600';
      case 'hazardous': return '#ff0000';
      default: return '#00ffff';
    }
  };

  const gaugeColor = getStatusColor();

  return (
    <div className="flex flex-col items-center p-6 bg-gray-900/50 backdrop-blur-md border border-gray-700/50 rounded-2xl shadow-2xl hover:shadow-cyan-500/20 transition-all duration-300 hover:scale-105">
      {/* Icon and Title */}
      <div className="flex items-center mb-4">
        <span className="text-2xl mr-2">{icon}</span>
        <h3 className="text-sm font-medium text-gray-300 uppercase tracking-wider">{title}</h3>
      </div>

      {/* Circular Progress */}
      <div className="relative mb-4">
        <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="8"
            fill="transparent"
            className="drop-shadow-sm"
          />
          {/* Progress circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            stroke={gaugeColor}
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out drop-shadow-lg"
            style={{
              filter: `drop-shadow(0 0 8px ${gaugeColor})`,
            }}
          />
          {/* Inner glow effect */}
          <circle
            cx="50"
            cy="50"
            r="35"
            fill="transparent"
            stroke={gaugeColor}
            strokeWidth="1"
            opacity="0.3"
            className="animate-pulse"
          />
        </svg>
        
        {/* Center value */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-white" style={{ textShadow: `0 0 10px ${gaugeColor}` }}>
            {value !== null ? Math.round(value) : '--'}
          </span>
          <span className="text-xs text-gray-400 uppercase">{unit}</span>
        </div>
      </div>

      {/* Status indicator */}
      <div className="flex items-center space-x-2">
        <div 
          className="w-3 h-3 rounded-full animate-pulse"
          style={{ backgroundColor: gaugeColor, boxShadow: `0 0 10px ${gaugeColor}` }}
        ></div>
        <span className="text-xs text-gray-300 uppercase font-medium">
          {status}
        </span>
      </div>
    </div>
  );
};

export default CircularGauge;
