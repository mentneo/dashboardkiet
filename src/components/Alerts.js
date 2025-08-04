import React, { useState, useMemo, useEffect } from 'react';

const Alerts = ({ sensorData, chartData, isLoading, error }) => {
  const [selectedSeverity, setSelectedSeverity] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [viewMode, setViewMode] = useState('active');
  const [alertHistory, setAlertHistory] = useState([]);

  // Alert severity levels
  const severityLevels = {
    critical: { color: '#ef4444', bg: 'bg-red-500/20', text: 'text-red-400', icon: '🚨' },
    high: { color: '#f97316', bg: 'bg-orange-500/20', text: 'text-orange-400', icon: '⚠️' },
    medium: { color: '#f59e0b', bg: 'bg-yellow-500/20', text: 'text-yellow-400', icon: '⚡' },
    low: { color: '#06b6d4', bg: 'bg-cyan-500/20', text: 'text-cyan-400', icon: 'ℹ️' }
  };

  // Alert thresholds configuration
  const alertThresholds = {
    pm25: [
      { level: 'critical', value: 75, message: 'PM2.5 levels are hazardous to health' },
      { level: 'high', value: 55, message: 'PM2.5 levels are unhealthy' },
      { level: 'medium', value: 35, message: 'PM2.5 levels are moderate' }
    ],
    pm10: [
      { level: 'critical', value: 200, message: 'PM10 levels are extremely high' },
      { level: 'high', value: 150, message: 'PM10 levels are unhealthy' },
      { level: 'medium', value: 100, message: 'PM10 levels are moderate' }
    ],
    temperature: [
      { level: 'critical', value: 40, message: 'Temperature is dangerously high' },
      { level: 'high', value: 35, message: 'Temperature is very high' },
      { level: 'medium', value: 30, message: 'Temperature is above normal' },
      { level: 'low', value: 5, message: 'Temperature is very low' }
    ],
    humidity: [
      { level: 'high', value: 80, message: 'Humidity is too high' },
      { level: 'medium', value: 70, message: 'Humidity is above optimal' },
      { level: 'low', value: 30, message: 'Humidity is below optimal' }
    ],
    sound: [
      { level: 'critical', value: 85, message: 'Noise level is damaging' },
      { level: 'high', value: 70, message: 'Noise level is very high' },
      { level: 'medium', value: 60, message: 'Noise level is above normal' }
    ]
  };

  // Generate current alerts based on sensor data
  const currentAlerts = useMemo(() => {
    if (!sensorData) return [];

    const alerts = [];
    Object.keys(alertThresholds).forEach(sensorType => {
      const currentValue = sensorData[sensorType];
      if (currentValue === undefined || currentValue === null) return;

      const thresholds = alertThresholds[sensorType];
      for (const threshold of thresholds) {
        let shouldAlert = false;

        if (threshold.level === 'low') {
          shouldAlert = currentValue < threshold.value;
        } else {
          shouldAlert = currentValue > threshold.value;
        }

        if (shouldAlert) {
          alerts.push({
            id: `${sensorType}-${threshold.level}-${Date.now()}`,
            sensorType,
            severity: threshold.level,
            message: threshold.message,
            value: currentValue,
            threshold: threshold.value,
            timestamp: new Date(),
            status: 'active',
            acknowledged: false
          });
          break; // Only add the highest severity alert for each sensor
        }
      }
    });

    return alerts;
  }, [sensorData]);

  // Mock historical alerts for demonstration
  useEffect(() => {
    const mockHistory = [
      {
        id: 'hist-1',
        sensorType: 'pm25',
        severity: 'high',
        message: 'PM2.5 levels exceeded safe limits',
        value: 58,
        threshold: 55,
        timestamp: new Date(Date.now() - 3600000), // 1 hour ago
        status: 'resolved',
        acknowledged: true,
        resolvedAt: new Date(Date.now() - 1800000),
        duration: '30 minutes'
      },
      {
        id: 'hist-2',
        sensorType: 'temperature',
        severity: 'medium',
        message: 'Temperature is above normal',
        value: 32,
        threshold: 30,
        timestamp: new Date(Date.now() - 7200000), // 2 hours ago
        status: 'resolved',
        acknowledged: true,
        resolvedAt: new Date(Date.now() - 5400000),
        duration: '30 minutes'
      },
      {
        id: 'hist-3',
        sensorType: 'sound',
        severity: 'critical',
        message: 'Noise level is damaging',
        value: 87,
        threshold: 85,
        timestamp: new Date(Date.now() - 86400000), // 1 day ago
        status: 'resolved',
        acknowledged: true,
        resolvedAt: new Date(Date.now() - 82800000),
        duration: '1 hour'
      }
    ];
    setAlertHistory(mockHistory);
  }, []);

  // Filter alerts based on selected criteria
  const filteredAlerts = useMemo(() => {
    const allAlerts = viewMode === 'active' ? currentAlerts : alertHistory;
    
    return allAlerts.filter(alert => {
      const severityMatch = selectedSeverity === 'all' || alert.severity === selectedSeverity;
      const statusMatch = selectedStatus === 'all' || alert.status === selectedStatus;
      return severityMatch && statusMatch;
    });
  }, [currentAlerts, alertHistory, selectedSeverity, selectedStatus, viewMode]);

  // Alert statistics
  const alertStats = useMemo(() => {
    const active = currentAlerts.length;
    const critical = currentAlerts.filter(a => a.severity === 'critical').length;
    const high = currentAlerts.filter(a => a.severity === 'high').length;
    const resolved = alertHistory.filter(a => a.status === 'resolved').length;

    return { active, critical, high, resolved };
  }, [currentAlerts, alertHistory]);

  // Get sensor icon
  const getSensorIcon = (sensorType) => {
    const icons = {
      pm25: '🌫️',
      pm10: '💨',
      temperature: '🌡️',
      humidity: '💧',
      sound: '🔊'
    };
    return icons[sensorType] || '📊';
  };

  // Get sensor unit
  const getSensorUnit = (sensorType) => {
    const units = {
      pm25: 'µg/m³',
      pm10: 'µg/m³',
      temperature: '°C',
      humidity: '%',
      sound: 'dB'
    };
    return units[sensorType] || '';
  };

  // Alert Card Component
  const AlertCard = ({ alert, onAcknowledge }) => {
    const severity = severityLevels[alert.severity];
    
    return (
      <div className={`bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 shadow-2xl hover:shadow-lg transition-all duration-300 ${severity.bg}`}>
        {/* Alert Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="text-2xl">{getSensorIcon(alert.sensorType)}</div>
            <div className="text-2xl">{severity.icon}</div>
            <div>
              <h3 className={`text-lg font-bold ${severity.text} uppercase`}>
                {alert.severity} Alert
              </h3>
              <p className="text-slate-400 text-sm capitalize">
                {alert.sensorType.replace(/([A-Z])/g, ' $1')} Sensor
              </p>
            </div>
          </div>
          <div className={`px-3 py-1 rounded-full text-xs font-medium ${
            alert.status === 'active' ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'
          }`}>
            {alert.status.toUpperCase()}
          </div>
        </div>

        {/* Alert Details */}
        <div className="mb-4">
          <p className="text-white text-base mb-3">{alert.message}</p>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-slate-400">Current Value:</span>
              <span className="text-white ml-2 font-semibold">
                {alert.value} {getSensorUnit(alert.sensorType)}
              </span>
            </div>
            <div>
              <span className="text-slate-400">Threshold:</span>
              <span className="text-white ml-2 font-semibold">
                {alert.threshold} {getSensorUnit(alert.sensorType)}
              </span>
            </div>
            <div>
              <span className="text-slate-400">Triggered:</span>
              <span className="text-white ml-2">
                {alert.timestamp.toLocaleString()}
              </span>
            </div>
            {alert.duration && (
              <div>
                <span className="text-slate-400">Duration:</span>
                <span className="text-white ml-2">{alert.duration}</span>
              </div>
            )}
          </div>
        </div>

        {/* Alert Actions */}
        {alert.status === 'active' && !alert.acknowledged && (
          <div className="flex space-x-3">
            <button
              onClick={() => onAcknowledge(alert.id)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors"
            >
              Acknowledge
            </button>
            <button className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg transition-colors">
              View Details
            </button>
          </div>
        )}

        {alert.acknowledged && (
          <div className="flex items-center text-sm text-green-400">
            <span className="mr-2">✓</span>
            Acknowledged
          </div>
        )}
      </div>
    );
  };

  const handleAcknowledge = (alertId) => {
    // In a real app, this would make an API call
    console.log(`Acknowledging alert: ${alertId}`);
  };

  if (error) {
    return (
      <div className="p-8">
        <div className="text-center py-20">
          <div className="text-red-500 text-6xl mb-4">🚨</div>
          <h2 className="text-red-400 text-2xl font-bold mb-2">Alerts System Unavailable</h2>
          <p className="text-slate-400">Unable to load alert data. Please check your connection.</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="flex justify-center items-center py-20">
          <div className="text-cyan-400 text-lg">Loading Alerts System...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      {/* Alerts Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Alert Management</h1>
          <p className="text-slate-400 text-lg">Real-time monitoring and alert system for environmental sensors</p>
        </div>
        
        {/* Controls */}
        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
          <select 
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            className="px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          
          <select 
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="resolved">Resolved</option>
          </select>

          <div className="flex bg-slate-800 border border-slate-600 rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode('active')}
              className={`px-4 py-2 text-sm ${viewMode === 'active' ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Active Alerts
            </button>
            <button
              onClick={() => setViewMode('history')}
              className={`px-4 py-2 text-sm ${viewMode === 'history' ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Alert History
            </button>
          </div>
        </div>
      </div>

      {/* Alert Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="text-3xl">🚨</div>
            <div className={`w-3 h-3 rounded-full ${alertStats.active > 0 ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`}></div>
          </div>
          <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">Active Alerts</h3>
          <div className="text-3xl font-bold text-white">{alertStats.active}</div>
        </div>

        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="text-3xl">⚠️</div>
            <div className={`w-3 h-3 rounded-full ${alertStats.critical > 0 ? 'bg-red-500 animate-pulse' : 'bg-slate-500'}`}></div>
          </div>
          <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">Critical</h3>
          <div className="text-3xl font-bold text-red-400">{alertStats.critical}</div>
        </div>

        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="text-3xl">🔔</div>
            <div className={`w-3 h-3 rounded-full ${alertStats.high > 0 ? 'bg-orange-500 animate-pulse' : 'bg-slate-500'}`}></div>
          </div>
          <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">High Priority</h3>
          <div className="text-3xl font-bold text-orange-400">{alertStats.high}</div>
        </div>

        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="text-3xl">✅</div>
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
          </div>
          <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">Resolved</h3>
          <div className="text-3xl font-bold text-green-400">{alertStats.resolved}</div>
        </div>
      </div>

      {/* Alert Threshold Overview */}
      <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl">
        <h3 className="text-2xl font-bold text-white mb-6">Alert Thresholds Configuration</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Object.keys(alertThresholds).map(sensorType => (
            <div key={sensorType} className="bg-slate-800/50 rounded-lg p-4">
              <div className="flex items-center space-x-3 mb-4">
                <div className="text-2xl">{getSensorIcon(sensorType)}</div>
                <h4 className="text-white font-semibold capitalize">
                  {sensorType.replace(/([A-Z])/g, ' $1')}
                </h4>
              </div>
              <div className="space-y-2 text-sm">
                {alertThresholds[sensorType].map((threshold, index) => (
                  <div key={index} className="flex justify-between items-center">
                    <span className={severityLevels[threshold.level].text}>
                      {threshold.level.charAt(0).toUpperCase() + threshold.level.slice(1)}:
                    </span>
                    <span className="text-white">
                      {threshold.level === 'low' ? '<' : '>'} {threshold.value} {getSensorUnit(sensorType)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Alerts List */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-bold text-white">
            {viewMode === 'active' ? 'Active Alerts' : 'Alert History'} 
            <span className="text-slate-400 text-lg ml-2">({filteredAlerts.length})</span>
          </h3>
        </div>

        {filteredAlerts.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">
              {viewMode === 'active' ? '✅' : '📋'}
            </div>
            <h3 className="text-xl font-bold text-slate-400 mb-2">
              {viewMode === 'active' ? 'No Active Alerts' : 'No Alert History'}
            </h3>
            <p className="text-slate-500">
              {viewMode === 'active' 
                ? 'All sensors are operating within normal parameters' 
                : 'No historical alerts found with current filters'
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredAlerts.map(alert => (
              <AlertCard
                key={alert.id}
                alert={alert}
                onAcknowledge={handleAcknowledge}
              />
            ))}
          </div>
        )}
      </div>

      {/* Alert Management Actions */}
      <div className="bg-gradient-to-r from-slate-900/80 to-slate-800/80 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl">
        <h3 className="text-2xl font-bold text-white mb-6">Alert Management</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button className="p-4 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-medium transition-colors">
            Configure Thresholds
          </button>
          <button className="p-4 bg-green-600 hover:bg-green-700 rounded-lg text-white font-medium transition-colors">
            Export Alert Report
          </button>
          <button className="p-4 bg-purple-600 hover:bg-purple-700 rounded-lg text-white font-medium transition-colors">
            Notification Settings
          </button>
        </div>
      </div>
    </div>
  );
};

export default Alerts;
