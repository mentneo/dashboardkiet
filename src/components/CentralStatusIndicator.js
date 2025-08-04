import React from 'react';

const CentralStatusIndicator = ({ overallStatus, aqiValue, primaryPollutant }) => {
  const getStatusConfig = () => {
    switch (overallStatus.toLowerCase()) {
      case 'good':
        return {
          color: '#00ffff',
          bgGradient: 'from-cyan-500/30 to-blue-500/30',
          borderColor: 'border-cyan-500/50',
          shadowColor: 'shadow-cyan-500/30',
          textColor: 'text-cyan-400',
          message: 'Air quality is excellent for outdoor activities'
        };
      case 'moderate':
        return {
          color: '#ffff00',
          bgGradient: 'from-yellow-500/30 to-amber-500/30',
          borderColor: 'border-yellow-500/50',
          shadowColor: 'shadow-yellow-500/30',
          textColor: 'text-yellow-400',
          message: 'Air quality is acceptable for most people'
        };
      case 'poor':
        return {
          color: '#ff6600',
          bgGradient: 'from-orange-500/30 to-red-500/30',
          borderColor: 'border-orange-500/50',
          shadowColor: 'shadow-orange-500/30',
          textColor: 'text-orange-400',
          message: 'Sensitive individuals should limit outdoor exposure'
        };
      default:
        return {
          color: '#6b7280',
          bgGradient: 'from-gray-500/30 to-gray-600/30',
          borderColor: 'border-gray-500/50',
          shadowColor: 'shadow-gray-500/30',
          textColor: 'text-gray-400',
          message: 'Monitoring air quality...'
        };
    }
  };

  const config = getStatusConfig();

  return (
    <div className={`
      relative p-8 rounded-3xl backdrop-blur-md border-2 transition-all duration-500
      bg-gradient-to-br ${config.bgGradient} ${config.borderColor} ${config.shadowColor}
      shadow-2xl hover:shadow-3xl transform hover:scale-105
    `}>
      {/* Outer glow effect */}
      <div 
        className="absolute -inset-1 rounded-3xl opacity-50 blur-lg animate-pulse"
        style={{ 
          background: `radial-gradient(circle, ${config.color}30, transparent)`
        }}
      ></div>

      {/* Content */}
      <div className="relative z-10 text-center">
        {/* Main Status */}
        <div className="mb-6">
          <div className={`text-5xl font-bold mb-2 ${config.textColor}`}>
            {overallStatus.toUpperCase()}
          </div>
          <div className="text-gray-300 text-lg">
            Air Quality Status
          </div>
        </div>

        {/* AQI Value */}
        <div className="mb-6">
          <div className="text-3xl font-bold text-white mb-1">
            AQI: {aqiValue || '--'}
          </div>
          {primaryPollutant && (
            <div className="text-sm text-gray-400 uppercase tracking-wider">
              Primary: {primaryPollutant}
            </div>
          )}
        </div>

        {/* Status Message */}
        <div className="text-sm text-gray-300 leading-relaxed max-w-xs mx-auto">
          {config.message}
        </div>

        {/* Pulsing ring animation */}
        <div className="absolute inset-0 rounded-3xl">
          <div 
            className="absolute inset-4 rounded-2xl animate-ping opacity-20"
            style={{ backgroundColor: config.color }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default CentralStatusIndicator;
