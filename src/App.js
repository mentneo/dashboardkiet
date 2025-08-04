import React, { useState, useEffect } from 'react';

// Conditional imports with fallbacks
let Sidebar, CircularGauge, StatusCard, CentralStatusIndicator, ThemeToggle, Chart, Analytics, Sensors, Alerts, Reports;

try {
  Sidebar = require('./components/Sidebar').default;
} catch {
  Sidebar = () => <div className="w-20 h-full bg-gray-900"></div>;
}

try {
  CircularGauge = require('./components/CircularGauge').default;
} catch {
  CircularGauge = ({ title, value, unit, icon }) => (
    <div className="p-4 bg-gray-800 rounded-lg text-white text-center">
      <div className="text-2xl mb-2">{icon}</div>
      <div className="text-sm mb-1">{title}</div>
      <div className="text-xl font-bold">{value} {unit}</div>
    </div>
  );
}

try {
  StatusCard = require('./components/StatusCard').default;
} catch {
  StatusCard = ({ title, value, description, status }) => (
    <div className="p-6 bg-gray-800 rounded-lg">
      <h3 className="text-gray-300 text-sm mb-2">{title}</h3>
      <div className="text-white text-2xl font-bold mb-1">{value}</div>
      <p className="text-gray-400 text-sm">{description}</p>
      <div className={`inline-block px-2 py-1 rounded text-xs mt-2 ${
        status === 'good' ? 'bg-green-500' : 
        status === 'moderate' ? 'bg-yellow-500' : 'bg-red-500'
      }`}>{status}</div>
    </div>
  );
}

try {
  CentralStatusIndicator = require('./components/CentralStatusIndicator').default;
} catch {
  CentralStatusIndicator = ({ overallStatus, aqiValue }) => (
    <div className="p-8 bg-gray-800 rounded-3xl text-center">
      <div className="text-4xl font-bold text-white mb-2">{overallStatus?.toUpperCase()}</div>
      <div className="text-2xl text-gray-300">AQI: {aqiValue || '--'}</div>
    </div>
  );
}

try {
  ThemeToggle = require('./components/ThemeToggle').default;
} catch {
  ThemeToggle = ({ toggleTheme }) => (
    <button onClick={toggleTheme} className="p-2 bg-gray-700 rounded-lg text-white">
      🌙
    </button>
  );
}

try {
  Chart = require('./components/Chart').default;
} catch {
  Chart = ({ title, data, dataKey }) => (
    <div className="p-4 bg-gray-800 rounded-lg">
      <h3 className="text-white mb-4">{title}</h3>
      <div className="text-gray-400">Chart component not available</div>
    </div>
  );
}

try {
  Analytics = require('./components/Analytics').default;
} catch {
  Analytics = () => (
    <div className="p-8 text-white">
      <h2 className="text-2xl font-bold mb-4">Analytics Page</h2>
      <p className="text-gray-400">Analytics component not available</p>
    </div>
  );
}

try {
  Sensors = require('./components/Sensors').default;
} catch {
  Sensors = () => (
    <div className="p-8 text-white">
      <h2 className="text-2xl font-bold mb-4">Sensors Page</h2>
      <p className="text-gray-400">Sensors component not available</p>
    </div>
  );
}

try {
  Alerts = require('./components/Alerts').default;
} catch {
  Alerts = () => (
    <div className="p-8 text-white">
      <h2 className="text-2xl font-bold mb-4">Alerts Page</h2>
      <p className="text-gray-400">Alerts component not available</p>
    </div>
  );
}

try {
  Reports = require('./components/Reports').default;
} catch {
  Reports = () => (
    <div className="p-8 text-white">
      <h2 className="text-2xl font-bold mb-4">Reports Page</h2>
      <p className="text-gray-400">Reports component not available</p>
    </div>
  );
}

const App = () => {
  const [sensorData, setSensorData] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState('dashboard'); // Add page state

  const CHANNEL_ID = '3025041';
  const READ_API_KEY = '7IHVXC06CIZWZDSC';
  const API_URL = `https://api.thingspeak.com/channels/${CHANNEL_ID}/feeds.json?api_key=${READ_API_KEY}&results=20`;

  // KIET Logo Component
  const KIETLogo = () => (
    <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl shadow-lg shadow-orange-500/30">
      <div className="text-white font-bold text-lg tracking-wider">
        <span className="text-2xl">K</span>
        <span className="text-xs">IET</span>
      </div>
    </div>
  );

  const fetchData = async () => {
    try {
      setError(null);
      const response = await fetch(API_URL);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.feeds && data.feeds.length > 0) {
        const latest = data.feeds[data.feeds.length - 1];
        setSensorData({
          pm25: parseFloat(latest.field1) || 0,
          pm10: parseFloat(latest.field2) || 0,
          temperature: parseFloat(latest.field3) || 0,
          humidity: parseFloat(latest.field4) || 0,
          sound: parseFloat(latest.field5) || 0,
          ozone: parseFloat(latest.field6) || 0,
          timestamp: latest.created_at
        });

        const chartPoints = data.feeds.slice(-15).map((feed, index) => ({
          time: new Date(feed.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          pm25: parseFloat(feed.field1) || 0,
          pm10: parseFloat(feed.field2) || 0,
          temperature: parseFloat(feed.field3) || 0,
          humidity: parseFloat(feed.field4) || 0,
          sound: parseFloat(feed.field5) || 0,
          ozone: parseFloat(feed.field6) || 0
        }));
        setChartData(chartPoints);
        
        setLastUpdated(new Date());
      } else {
        throw new Error('No data available from ThingSpeak');
      }
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError(error.message);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  const getAirQualityStatus = (pm25) => {
    if (pm25 <= 12) return 'good';
    if (pm25 <= 35) return 'moderate';
    if (pm25 <= 55) return 'poor';
    return 'hazardous';
  };

  const getTemperatureStatus = (temp) => {
    if (temp >= 18 && temp <= 24) return 'good';
    if (temp >= 15 && temp <= 30) return 'moderate';
    return 'poor';
  };

  const getHumidityStatus = (humidity) => {
    if (humidity >= 40 && humidity <= 60) return 'good';
    if (humidity >= 30 && humidity <= 70) return 'moderate';
    return 'poor';
  };

  const getSoundStatus = (sound) => {
    if (sound <= 45) return 'good';
    if (sound <= 60) return 'moderate';
    return 'poor';
  };

  const getOverallStatus = () => {
    if (!sensorData) return 'monitoring';
    const pm25Status = getAirQualityStatus(sensorData.pm25);
    const tempStatus = getTemperatureStatus(sensorData.temperature);
    
    if (pm25Status === 'hazardous' || tempStatus === 'poor') return 'poor';
    if (pm25Status === 'poor' || tempStatus === 'moderate') return 'moderate';
    return 'good';
  };

  const calculateAQI = () => {
    if (!sensorData) return null;
    const pm25 = sensorData.pm25;
    if (pm25 <= 12) return Math.round(pm25 * 4.17);
    if (pm25 <= 35) return Math.round(51 + (pm25 - 12) * 2.13);
    if (pm25 <= 55) return Math.round(101 + (pm25 - 35) * 2.5);
    return Math.round(151 + (pm25 - 55) * 1.96);
  };

  // Error Display Component
  const ErrorDisplay = ({ error }) => (
    <div className="flex flex-col justify-center items-center py-40">
      <div className="text-red-500 text-6xl mb-4">⚠️</div>
      <h2 className="text-red-400 text-2xl font-bold mb-2">Connection Error</h2>
      <p className="text-gray-400 text-center max-w-md mb-4">{error}</p>
      <button 
        onClick={fetchData}
        className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
      >
        Retry Connection
      </button>
    </div>
  );

  // Page Navigation Handler
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // Render different pages based on currentPage state
  const renderPageContent = () => {
    switch (currentPage) {
      case 'analytics':
        return (
          <Analytics 
            sensorData={sensorData}
            chartData={chartData}
            isLoading={isLoading}
            error={error}
          />
        );
      case 'sensors':
        return (
          <Sensors 
            sensorData={sensorData}
            chartData={chartData}
            isLoading={isLoading}
            error={error}
          />
        );
      case 'alerts':
        return (
          <Alerts 
            sensorData={sensorData}
            chartData={chartData}
            isLoading={isLoading}
            error={error}
          />
        );
      case 'reports':
        return (
          <Reports 
            sensorData={sensorData}
            chartData={chartData}
            isLoading={isLoading}
            error={error}
          />
        );
      case 'dashboard':
      default:
        return (
          <>
            {/* Dashboard Content */}
            {!isLoading && !error && sensorData && (
              <main className="p-8 space-y-10">
                {/* Hero Section - Central Status */}
                <div className="text-center mb-12">
                  <div className="inline-block">
                    <CentralStatusIndicator
                      overallStatus={getOverallStatus()}
                      aqiValue={calculateAQI()}
                      primaryPollutant="PM2.5"
                    />
                  </div>
                </div>

                {/* Main Metrics Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mb-12">
                  <StatusCard
                    title="Air Quality Index"
                    status={getAirQualityStatus(sensorData.pm25)}
                    value={calculateAQI()}
                    description="Overall air quality rating"
                    trend="stable"
                  />
                  <StatusCard
                    title="Temperature Control"
                    status={getTemperatureStatus(sensorData.temperature)}
                    value={`${sensorData.temperature.toFixed(1)}°C`}
                    description="Ambient temperature level"
                    trend="stable"
                  />
                  <StatusCard
                    title="Humidity Level"
                    status={getHumidityStatus(sensorData.humidity)}
                    value={`${sensorData.humidity.toFixed(1)}%`}
                    description="Relative humidity measurement"
                    trend="up"
                  />
                  <StatusCard
                    title="Noise Monitoring"
                    status={getSoundStatus(sensorData.sound)}
                    value={`${sensorData.sound.toFixed(1)} dB`}
                    description="Environmental sound level"
                    trend="down"
                  />
                </div>

                {/* Circular Gauges - Enhanced Layout */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 mb-12">
                  <CircularGauge
                    title="PM2.5"
                    value={sensorData.pm25}
                    unit="µg/m³"
                    max={100}
                    icon="🌫️"
                    status={getAirQualityStatus(sensorData.pm25)}
                  />
                  <CircularGauge
                    title="PM10"
                    value={sensorData.pm10}
                    unit="µg/m³"
                    max={150}
                    icon="💨"
                    status={getAirQualityStatus(sensorData.pm10)}
                  />
                  <CircularGauge
                    title="Ozone"
                    value={sensorData.ozone}
                    unit="ppb"
                    max={200}
                    icon="☁️"
                    status={sensorData.ozone <= 70 ? 'good' : sensorData.ozone <= 120 ? 'moderate' : 'poor'}
                  />
                  <CircularGauge
                    title="Temperature"
                    value={sensorData.temperature}
                    unit="°C"
                    max={50}
                    icon="🌡️"
                    status={getTemperatureStatus(sensorData.temperature)}
                  />
                  <CircularGauge
                    title="Humidity"
                    value={sensorData.humidity}
                    unit="%"
                    max={100}
                    icon="💧"
                    status={getHumidityStatus(sensorData.humidity)}
                  />
                  <CircularGauge
                    title="Sound"
                    value={sensorData.sound}
                    unit="dB"
                    max={100}
                    icon="🔊"
                    status={getSoundStatus(sensorData.sound)}
                  />
                </div>

                {/* Enhanced Charts Section */}
                <div className="space-y-8">
                  <div className="text-center">
                    <h2 className="text-3xl font-bold text-white mb-2">Real-Time Analytics</h2>
                    <p className="text-slate-400">Live sensor data trends and patterns</p>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
                    <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl hover:shadow-cyan-500/10 transition-all duration-300">
                      <Chart
                        data={chartData}
                        dataKey="pm25"
                        title="PM2.5 Concentration"
                        color="#ff6b6b"
                      />
                    </div>
                    <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl hover:shadow-blue-500/10 transition-all duration-300">
                      <Chart
                        data={chartData}
                        dataKey="temperature"
                        title="Temperature Variation"
                        color="#4ecdc4"
                      />
                    </div>
                    <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl hover:shadow-purple-500/10 transition-all duration-300">
                      <Chart
                        data={chartData}
                        dataKey="humidity"
                        title="Humidity Levels"
                        color="#45b7d1"
                      />
                    </div>
                  </div>
                </div>

                {/* Environmental Health Index */}
                <div className="bg-gradient-to-r from-slate-900/80 to-slate-800/80 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl">
                  <h3 className="text-2xl font-bold text-white mb-6 text-center">Environmental Health Index</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div className="text-center">
                      <div className="text-3xl mb-2">🌿</div>
                      <div className="text-cyan-400 font-bold text-lg">Good</div>
                      <div className="text-slate-400 text-sm">0-50 AQI</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl mb-2">⚠️</div>
                      <div className="text-yellow-400 font-bold text-lg">Moderate</div>
                      <div className="text-slate-400 text-sm">51-100 AQI</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl mb-2">🚨</div>
                      <div className="text-orange-400 font-bold text-lg">Poor</div>
                      <div className="text-slate-400 text-sm">101-150 AQI</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl mb-2">☠️</div>
                      <div className="text-red-400 font-bold text-lg">Hazardous</div>
                      <div className="text-slate-400 text-sm">151+ AQI</div>
                    </div>
                  </div>
                </div>
              </main>
            )}
          </>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Enhanced animated background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-cyan-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
        
        {/* Grid pattern overlay */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=60 height=60 viewBox=0 0 60 60" xmlns="http://www.w3.org/2000/svg" fill="none" fill-rule="evenodd" fill-opacity="0.05" cx="30" cy="30" r="1"></div>
      </div>

      {/* Modern Sidebar with Navigation */}
      <Sidebar currentPage={currentPage} onPageChange={handlePageChange} />

      {/* Main Content */}
      <div className="ml-20 relative z-10">
        {/* Enhanced Header */}
        <header className="bg-slate-900/70 backdrop-blur-xl border-b border-slate-700/50 px-8 py-6 shadow-2xl">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-6">
              <KIETLogo />
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                  Smart Environment Monitor
                </h1>
                <p className="text-cyan-300 font-medium text-lg mt-1">
                  KIET Group of Institutions - IoT Control Center
                </p>
                <div className="flex items-center space-x-4 mt-2">
                  <span className="text-sm text-slate-400">Current Page:</span>
                  <span className="px-3 py-1 bg-cyan-500/20 text-cyan-400 rounded-full text-sm font-medium capitalize">
                    {currentPage}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-8">
              <div className="text-right">
                <div className="text-sm text-slate-400 uppercase tracking-wider">Last Sync</div>
                <div className="text-white font-mono text-lg">
                  {lastUpdated ? lastUpdated.toLocaleTimeString() : '--:--:--'}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full animate-pulse shadow-lg ${
                  error ? 'bg-red-500 shadow-red-500/50' : 'bg-green-500 shadow-green-500/50'
                }`}></div>
                <span className={`text-sm font-medium ${error ? 'text-red-400' : 'text-green-400'}`}>
                  {error ? 'ERROR' : 'LIVE'}
                </span>
              </div>
              <ThemeToggle isDark={isDarkMode} toggleTheme={() => setIsDarkMode(!isDarkMode)} />
            </div>
          </div>
        </header>

        {/* Enhanced Loading State */}
        {isLoading && !error && (
          <div className="flex flex-col justify-center items-center py-40">
            <div className="relative mb-8">
              <div className="w-20 h-20 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin"></div>
              <div className="absolute inset-0 w-20 h-20 border-4 border-transparent border-t-purple-500 rounded-full animate-spin animation-delay-150"></div>
              <div className="absolute inset-2 w-16 h-16 border-4 border-transparent border-t-blue-500 rounded-full animate-spin animation-delay-300"></div>
            </div>
            <p className="text-cyan-400 text-lg font-medium animate-pulse">Initializing IoT Dashboard...</p>
          </div>
        )}

        {/* Error State */}
        {error && <ErrorDisplay error={error} />}

        {/* Render Page Content */}
        {renderPageContent()}

        {/* Enhanced Footer */}
        <footer className="bg-slate-900/50 backdrop-blur-xl border-t border-slate-700/50 px-8 py-8 mt-12">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex items-center space-x-4">
              <KIETLogo />
              <div>
                <p className="text-cyan-400 font-bold text-lg">
                  🚀 Powered by ThingSpeak IoT Platform
                </p>
                <p className="text-slate-400 text-sm">
                  © 2024 KIET Group of Institutions - Smart Campus Environmental Monitoring
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-6 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-slate-400">Auto-refresh: 10s</span>
              </div>
              <div className="text-slate-400">
                Channel: {CHANNEL_ID}
              </div>
              <div className="text-slate-400">
                Sensors: 6 Active
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default App;
