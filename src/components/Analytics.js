import React, { useState, useEffect, useMemo } from 'react';

// Safe Chart import
let Chart;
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

const Analytics = ({ sensorData, chartData, isLoading, error }) => {
  const [selectedTimeRange, setSelectedTimeRange] = useState('24h');
  const [selectedMetric, setSelectedMetric] = useState('all');
  const [historicalData, setHistoricalData] = useState([]);

  // Calculate analytics data
  const analyticsData = useMemo(() => {
    if (!chartData || chartData.length === 0) return null;

    const latest = chartData[chartData.length - 1];
    const previous = chartData[chartData.length - 2] || latest;

    return {
      trends: {
        pm25: ((latest.pm25 - previous.pm25) / previous.pm25 * 100).toFixed(1),
        pm10: ((latest.pm10 - previous.pm10) / previous.pm10 * 100).toFixed(1),
        temperature: ((latest.temperature - previous.temperature) / previous.temperature * 100).toFixed(1),
        humidity: ((latest.humidity - previous.humidity) / previous.humidity * 100).toFixed(1),
        sound: ((latest.sound - previous.sound) / previous.sound * 100).toFixed(1),
      },
      averages: {
        pm25: (chartData.reduce((sum, item) => sum + item.pm25, 0) / chartData.length).toFixed(1),
        pm10: (chartData.reduce((sum, item) => sum + item.pm10, 0) / chartData.length).toFixed(1),
        temperature: (chartData.reduce((sum, item) => sum + item.temperature, 0) / chartData.length).toFixed(1),
        humidity: (chartData.reduce((sum, item) => sum + item.humidity, 0) / chartData.length).toFixed(1),
        sound: (chartData.reduce((sum, item) => sum + item.sound, 0) / chartData.length).toFixed(1),
      },
      peaks: {
        pm25: Math.max(...chartData.map(item => item.pm25)).toFixed(1),
        pm10: Math.max(...chartData.map(item => item.pm10)).toFixed(1),
        temperature: Math.max(...chartData.map(item => item.temperature)).toFixed(1),
        humidity: Math.max(...chartData.map(item => item.humidity)).toFixed(1),
        sound: Math.max(...chartData.map(item => item.sound)).toFixed(1),
      }
    };
  }, [chartData]);

  // Time range options
  const timeRanges = [
    { value: '1h', label: '1 Hour' },
    { value: '6h', label: '6 Hours' },
    { value: '24h', label: '24 Hours' },
    { value: '7d', label: '7 Days' },
    { value: '30d', label: '30 Days' }
  ];

  // Metric options
  const metrics = [
    { value: 'all', label: 'All Metrics' },
    { value: 'air_quality', label: 'Air Quality' },
    { value: 'climate', label: 'Climate' },
    { value: 'noise', label: 'Noise Level' }
  ];

  // Analytics cards data
  const analyticsCards = [
    {
      title: 'Data Points Collected',
      value: chartData?.length || 0,
      icon: '📊',
      color: 'from-blue-500 to-cyan-500',
      change: '+12%'
    },
    {
      title: 'Average PM2.5',
      value: `${analyticsData?.averages.pm25 || '--'} µg/m³`,
      icon: '🌫️',
      color: 'from-red-500 to-pink-500',
      change: `${analyticsData?.trends.pm25 || 0}%`
    },
    {
      title: 'Average PM10',
      value: `${analyticsData?.averages.pm10 || '--'} µg/m³`,
      icon: '💨',
      color: 'from-orange-500 to-yellow-500',
      change: `${analyticsData?.trends.pm10 || 0}%`
    },
    {
      title: 'Peak Temperature',
      value: `${analyticsData?.peaks.temperature || '--'}°C`,
      icon: '🌡️',
      color: 'from-orange-500 to-red-500',
      change: `${analyticsData?.trends.temperature || 0}%`
    },
    {
      title: 'Humidity Range',
      value: `${analyticsData?.averages.humidity || '--'}%`,
      icon: '💧',
      color: 'from-purple-500 to-pink-500',
      change: `${analyticsData?.trends.humidity || 0}%`
    },
    {
      title: 'Sound Level',
      value: `${analyticsData?.averages.sound || '--'} dB`,
      icon: '🔊',
      color: 'from-green-500 to-emerald-500',
      change: `${analyticsData?.trends.sound || 0}%`
    }
  ];

  const AnalyticsCard = ({ title, value, icon, color, change }) => (
    <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 shadow-2xl hover:shadow-lg transition-all duration-300">
      <div className="flex items-center justify-between mb-4">
        <div className="text-3xl">{icon}</div>
        <div className={`px-3 py-1 rounded-full text-sm font-medium ${
          parseFloat(change) >= 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
        }`}>
          {change}
        </div>
      </div>
      <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">{title}</h3>
      <div className="text-3xl font-bold text-white mb-2">{value}</div>
      <div className={`h-2 bg-gradient-to-r ${color} rounded-full opacity-60`}></div>
    </div>
  );

  if (error) {
    return (
      <div className="p-8">
        <div className="text-center py-20">
          <div className="text-red-500 text-6xl mb-4">📊</div>
          <h2 className="text-red-400 text-2xl font-bold mb-2">Analytics Unavailable</h2>
          <p className="text-slate-400">Unable to load analytics data. Please check your connection.</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="flex justify-center items-center py-20">
          <div className="text-cyan-400 text-lg">Loading Analytics...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      {/* Analytics Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Environmental Analytics</h1>
          <p className="text-slate-400 text-lg">Deep insights into environmental data patterns and trends</p>
        </div>
        
        {/* Filters */}
        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
          <select 
            value={selectedTimeRange}
            onChange={(e) => setSelectedTimeRange(e.target.value)}
            className="px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
          >
            {timeRanges.map(range => (
              <option key={range.value} value={range.value}>{range.label}</option>
            ))}
          </select>
          
          <select 
            value={selectedMetric}
            onChange={(e) => setSelectedMetric(e.target.value)}
            className="px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
          >
            {metrics.map(metric => (
              <option key={metric.value} value={metric.value}>{metric.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Analytics Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        {analyticsCards.map((card, index) => (
          <AnalyticsCard key={index} {...card} />
        ))}
      </div>

      {/* Advanced Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Multi-metric Comparison Chart */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-white">Multi-Metric Analysis</h3>
            <div className="flex space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
            </div>
          </div>
          <Chart
            data={chartData}
            dataKey="pm25"
            title="All Sensors Correlation Analysis"
            color="#ff6b6b"
          />
        </div>

        {/* Trend Analysis */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl">
          <h3 className="text-2xl font-bold text-white mb-6">Trend Analysis</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-red-500 rounded-full"></div>
                <span className="text-white">PM2.5 Trend</span>
              </div>
              <div className={`font-bold ${
                parseFloat(analyticsData?.trends.pm25 || 0) >= 0 ? 'text-red-400' : 'text-green-400'
              }`}>
                {analyticsData?.trends.pm25 || 0}%
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-orange-500 rounded-full"></div>
                <span className="text-white">PM10 Trend</span>
              </div>
              <div className={`font-bold ${
                parseFloat(analyticsData?.trends.pm10 || 0) >= 0 ? 'text-red-400' : 'text-green-400'
              }`}>
                {analyticsData?.trends.pm10 || 0}%
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                <span className="text-white">Temperature Trend</span>
              </div>
              <div className={`font-bold ${
                parseFloat(analyticsData?.trends.temperature || 0) >= 0 ? 'text-orange-400' : 'text-blue-400'
              }`}>
                {analyticsData?.trends.temperature || 0}%
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                <span className="text-white">Humidity Trend</span>
              </div>
              <div className={`font-bold ${
                parseFloat(analyticsData?.trends.humidity || 0) >= 0 ? 'text-green-400' : 'text-red-400'
              }`}>
                {analyticsData?.trends.humidity || 0}%
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-purple-500 rounded-full"></div>
                <span className="text-white">Sound Trend</span>
              </div>
              <div className={`font-bold ${
                parseFloat(analyticsData?.trends.sound || 0) >= 0 ? 'text-purple-400' : 'text-green-400'
              }`}>
                {analyticsData?.trends.sound || 0}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-5 gap-6">
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6 shadow-2xl">
          <Chart
            data={chartData}
            dataKey="pm25"
            title="PM2.5 Analysis"
            color="#ef4444"
          />
        </div>
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6 shadow-2xl">
          <Chart
            data={chartData}
            dataKey="pm10"
            title="PM10 Analysis"
            color="#f97316"
          />
        </div>
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6 shadow-2xl">
          <Chart
            data={chartData}
            dataKey="temperature"
            title="Temperature"
            color="#f59e0b"
          />
        </div>
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6 shadow-2xl">
          <Chart
            data={chartData}
            dataKey="humidity"
            title="Humidity"
            color="#06b6d4"
          />
        </div>
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6 shadow-2xl">
          <Chart
            data={chartData}
            dataKey="sound"
            title="Sound Level"
            color="#10b981"
          />
        </div>
      </div>

      {/* Insights and Recommendations */}
      <div className="bg-gradient-to-r from-slate-900/80 to-slate-800/80 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl">
        <h3 className="text-2xl font-bold text-white mb-6">AI-Powered Insights</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h4 className="text-lg font-semibold text-cyan-400 mb-4">Key Observations</h4>
            <ul className="space-y-3 text-slate-300">
              <li className="flex items-start space-x-3">
                <span className="text-green-400 mt-1">•</span>
                <span>Air quality shows improvement during early morning hours</span>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-yellow-400 mt-1">•</span>
                <span>Temperature peaks correlate with increased PM2.5 levels</span>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-blue-400 mt-1">•</span>
                <span>Humidity levels remain within optimal range most of the time</span>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-lg font-semibold text-purple-400 mb-4">Recommendations</h4>
            <ul className="space-y-3 text-slate-300">
              <li className="flex items-start space-x-3">
                <span className="text-green-400 mt-1">✓</span>
                <span>Maintain current ventilation schedule</span>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-orange-400 mt-1">⚡</span>
                <span>Consider air purification during peak hours</span>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-blue-400 mt-1">📊</span>
                <span>Monitor temperature-pollution correlation closely</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
