import React, { useState, useMemo } from 'react';

// Safe imports
let Chart, CircularGauge;
try {
  Chart = require('./Chart').default;
} catch {
  Chart = ({ title }) => (
    <div className="p-4 bg-gray-800 rounded-lg">
      <h3 className="text-white mb-4">{title}</h3>
      <div className="text-gray-400">Chart component not available</div>
    </div>
  );
}

try {
  CircularGauge = require('./CircularGauge').default;
} catch {
  CircularGauge = ({ title, value, unit, icon }) => (
    <div className="p-4 bg-gray-800 rounded-lg text-white text-center">
      <div className="text-2xl mb-2">{icon}</div>
      <div className="text-sm mb-1">{title}</div>
      <div className="text-xl font-bold">{value} {unit}</div>
    </div>
  );
}

const Sensors = ({ sensorData, chartData, isLoading, error }) => {
  const [selectedSensor, setSelectedSensor] = useState('all');
  const [viewMode, setViewMode] = useState('grid');

  // Sensor configurations
  const sensorConfigs = [
    {
      id: 'pm25',
      name: 'PM2.5 Sensor',
      icon: '🌫️',
      unit: 'µg/m³',
      description: 'Fine particulate matter with diameter ≤ 2.5 micrometers',
      color: '#ef4444',
      thresholds: { good: 12, moderate: 35, poor: 55 },
      location: 'Main Campus - Building A',
      status: 'active',
      lastCalibration: '2024-01-15'
    },
    {
      id: 'pm10',
      name: 'PM10 Sensor',
      icon: '💨',
      unit: 'µg/m³',
      description: 'Coarse particulate matter with diameter ≤ 10 micrometers',
      color: '#f97316',
      thresholds: { good: 50, moderate: 100, poor: 150 },
      location: 'Main Campus - Building A',
      status: 'active',
      lastCalibration: '2024-01-15'
    },
    {
      id: 'temperature',
      name: 'Temperature Sensor',
      icon: '🌡️',
      unit: '°C',
      description: 'Ambient air temperature measurement',
      color: '#f59e0b',
      thresholds: { good: [18, 24], moderate: [15, 30] },
      location: 'Weather Station - Rooftop',
      status: 'active',
      lastCalibration: '2024-01-10'
    },
    {
      id: 'humidity',
      name: 'Humidity Sensor',
      icon: '💧',
      unit: '%',
      description: 'Relative humidity percentage',
      color: '#06b6d4',
      thresholds: { good: [40, 60], moderate: [30, 70] },
      location: 'Weather Station - Rooftop',
      status: 'active',
      lastCalibration: '2024-01-10'
    },
    {
      id: 'sound',
      name: 'Sound Level Sensor',
      icon: '🔊',
      unit: 'dB',
      description: 'Environmental noise level measurement',
      color: '#10b981',
      thresholds: { good: 45, moderate: 60, poor: 80 },
      location: 'Campus Center - Ground Level',
      status: 'active',
      lastCalibration: '2024-01-12'
    }
  ];

  // Calculate sensor statistics
  const sensorStats = useMemo(() => {
    if (!chartData || chartData.length === 0) return {};

    const stats = {};
    sensorConfigs.forEach(sensor => {
      const values = chartData.map(item => item[sensor.id] || 0);
      stats[sensor.id] = {
        current: sensorData?.[sensor.id] || 0,
        average: (values.reduce((sum, val) => sum + val, 0) / values.length).toFixed(1),
        min: Math.min(...values).toFixed(1),
        max: Math.max(...values).toFixed(1),
        trend: values.length > 1 ? ((values[values.length - 1] - values[values.length - 2]) / values[values.length - 2] * 100).toFixed(1) : 0
      };
    });
    return stats;
  }, [chartData, sensorData, sensorConfigs]);

  // Get sensor status
  const getSensorStatus = (sensorId, value) => {
    const config = sensorConfigs.find(s => s.id === sensorId);
    if (!config) return 'unknown';

    if (Array.isArray(config.thresholds.good)) {
      const [min, max] = config.thresholds.good;
      if (value >= min && value <= max) return 'good';
      const [modMin, modMax] = config.thresholds.moderate || [0, 100];
      if (value >= modMin && value <= modMax) return 'moderate';
      return 'poor';
    } else {
      if (value <= config.thresholds.good) return 'good';
      if (value <= config.thresholds.moderate) return 'moderate';
      return 'poor';
    }
  };

  // Sensor Detail Card Component
  const SensorDetailCard = ({ sensor, stats }) => (
    <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl hover:shadow-lg transition-all duration-300">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <div className="text-4xl">{sensor.icon}</div>
          <div>
            <h3 className="text-2xl font-bold text-white">{sensor.name}</h3>
            <p className="text-slate-400 text-sm">{sensor.description}</p>
          </div>
        </div>
        <div className={`px-3 py-1 rounded-full text-sm font-medium ${
          sensor.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
        }`}>
          {sensor.status.toUpperCase()}
        </div>
      </div>

      {/* Current Reading and Gauge */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="flex justify-center">
          <CircularGauge
            title={sensor.name}
            value={stats?.current || 0}
            unit={sensor.unit}
            max={sensor.id === 'temperature' ? 50 : sensor.id === 'humidity' ? 100 : sensor.thresholds.poor || 100}
            icon={sensor.icon}
            status={getSensorStatus(sensor.id, stats?.current || 0)}
          />
        </div>
        <div className="space-y-4">
          <div className="bg-slate-800/50 rounded-lg p-4">
            <div className="text-slate-400 text-sm mb-1">Current Reading</div>
            <div className="text-3xl font-bold text-white">{stats?.current || '--'} {sensor.unit}</div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-slate-800/50 rounded-lg p-3 text-center">
              <div className="text-slate-400 text-xs mb-1">AVG</div>
              <div className="text-lg font-bold text-white">{stats?.average}</div>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-3 text-center">
              <div className="text-slate-400 text-xs mb-1">MIN</div>
              <div className="text-lg font-bold text-green-400">{stats?.min}</div>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-3 text-center">
              <div className="text-slate-400 text-xs mb-1">MAX</div>
              <div className="text-lg font-bold text-red-400">{stats?.max}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="mb-8">
        <Chart
          data={chartData}
          dataKey={sensor.id}
          title={`${sensor.name} Trend`}
          color={sensor.color}
        />
      </div>

      {/* Sensor Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <h4 className="text-lg font-semibold text-white">Sensor Details</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400">Location:</span>
              <span className="text-white">{sensor.location}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Last Calibration:</span>
              <span className="text-white">{sensor.lastCalibration}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Data Points:</span>
              <span className="text-white">{chartData?.length || 0}</span>
            </div>
          </div>
        </div>
        <div className="space-y-3">
          <h4 className="text-lg font-semibold text-white">Health Thresholds</h4>
          <div className="space-y-2 text-sm">
            {Array.isArray(sensor.thresholds.good) ? (
              <>
                <div className="flex justify-between">
                  <span className="text-green-400">Good:</span>
                  <span className="text-white">{sensor.thresholds.good[0]}-{sensor.thresholds.good[1]} {sensor.unit}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-yellow-400">Moderate:</span>
                  <span className="text-white">{sensor.thresholds.moderate?.[0]}-{sensor.thresholds.moderate?.[1]} {sensor.unit}</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-between">
                  <span className="text-green-400">Good:</span>
                  <span className="text-white">≤ {sensor.thresholds.good} {sensor.unit}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-yellow-400">Moderate:</span>
                  <span className="text-white">≤ {sensor.thresholds.moderate} {sensor.unit}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-red-400">Poor:</span>
                  <span className="text-white"> {sensor.thresholds.moderate} {sensor.unit}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  if (error) {
    return (
      <div className="p-8">
        <div className="text-center py-20">
          <div className="text-red-500 text-6xl mb-4">🔬</div>
          <h2 className="text-red-400 text-2xl font-bold mb-2">Sensors Unavailable</h2>
          <p className="text-slate-400">Unable to load sensor data. Please check your connection.</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="flex justify-center items-center py-20">
          <div className="text-cyan-400 text-lg">Loading Sensor Data...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      {/* Sensors Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Sensor Management</h1>
          <p className="text-slate-400 text-lg">Comprehensive monitoring of all environmental sensors</p>
        </div>
        
        {/* Controls */}
        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
          <select 
            value={selectedSensor}
            onChange={(e) => setSelectedSensor(e.target.value)}
            className="px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
          >
            <option value="all">All Sensors</option>
            {sensorConfigs.map(sensor => (
              <option key={sensor.id} value={sensor.id}>{sensor.name}</option>
            ))}
          </select>
          
          <div className="flex bg-slate-800 border border-slate-600 rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-4 py-2 text-sm ${viewMode === 'grid' ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Grid View
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-4 py-2 text-sm ${viewMode === 'list' ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Detailed View
            </button>
          </div>
        </div>
      </div>

      {/* Sensor Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
        {sensorConfigs.map(sensor => {
          const stats = sensorStats[sensor.id];
          return (
            <div key={sensor.id} className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 shadow-2xl hover:shadow-lg transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <div className="text-3xl">{sensor.icon}</div>
                <div className={`w-3 h-3 rounded-full ${
                  sensor.status === 'active' ? 'bg-green-500 animate-pulse' : 'bg-red-500'
                }`}></div>
              </div>
              <h3 className="text-white font-semibold mb-2">{sensor.name}</h3>
              <div className="text-2xl font-bold text-white mb-1">
                {stats?.current || '--'} {sensor.unit}
              </div>
              <div className={`text-sm ${
                parseFloat(stats?.trend || 0) >= 0 ? 'text-red-400' : 'text-green-400'
              }`}>
                {stats?.trend > 0 ? '+' : ''}{stats?.trend || 0}% trend
              </div>
            </div>
          );
        })}
      </div>

      {/* Sensor Details */}
      {viewMode === 'list' && (
        <div className="space-y-8">
          {sensorConfigs
            .filter(sensor => selectedSensor === 'all' || sensor.id === selectedSensor)
            .map(sensor => (
              <SensorDetailCard
                key={sensor.id}
                sensor={sensor}
                stats={sensorStats[sensor.id]}
              />
            ))}
        </div>
      )}

      {/* Grid View Charts */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
          {sensorConfigs
            .filter(sensor => selectedSensor === 'all' || sensor.id === selectedSensor)
            .map(sensor => (
              <div key={sensor.id} className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="text-3xl">{sensor.icon}</div>
                  <div>
                    <h3 className="text-xl font-bold text-white">{sensor.name}</h3>
                    <p className="text-slate-400 text-sm">{sensorStats[sensor.id]?.current || '--'} {sensor.unit}</p>
                  </div>
                </div>
                <Chart
                  data={chartData}
                  dataKey={sensor.id}
                  title={`${sensor.name} Trend`}
                  color={sensor.color}
                />
              </div>
            ))}
        </div>
      )}

      {/* System Status */}
      <div className="bg-gradient-to-r from-slate-900/80 to-slate-800/80 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl">
        <h3 className="text-2xl font-bold text-white mb-6">System Status</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="text-4xl mb-3">⚡</div>
            <div className="text-2xl font-bold text-green-400">{sensorConfigs.filter(s => s.status === 'active').length}/{sensorConfigs.length}</div>
            <div className="text-slate-400">Active Sensors</div>
          </div>
          <div className="text-center">
            <div className="text-4xl mb-3">📡</div>
            <div className="text-2xl font-bold text-cyan-400">{chartData?.length || 0}</div>
            <div className="text-slate-400">Data Points</div>
          </div>
          <div className="text-center">
            <div className="text-4xl mb-3">🔄</div>
            <div className="text-2xl font-bold text-blue-400">10s</div>
            <div className="text-slate-400">Update Interval</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sensors;
