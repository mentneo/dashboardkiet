import React, { useState, useMemo, useEffect } from 'react';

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

const Reports = ({ sensorData, chartData, isLoading, error }) => {
  const [selectedReport, setSelectedReport] = useState('environmental');
  const [dateRange, setDateRange] = useState('7days');
  const [exportFormat, setExportFormat] = useState('pdf');
  const [generatingReport, setGeneratingReport] = useState(false);

  // Report types
  const reportTypes = [
    { id: 'environmental', name: 'Environmental Summary', icon: '🌍' },
    { id: 'air_quality', name: 'Air Quality Analysis', icon: '🌬️' },
    { id: 'climate', name: 'Climate Monitoring', icon: '🌡️' },
    { id: 'compliance', name: 'Compliance Report', icon: '📋' },
    { id: 'alerts', name: 'Alerts Summary', icon: '🚨' }
  ];

  // Date range options
  const dateRanges = [
    { value: '24h', label: 'Last 24 Hours' },
    { value: '7days', label: 'Last 7 Days' },
    { value: '30days', label: 'Last 30 Days' },
    { value: '90days', label: 'Last 3 Months' },
    { value: 'custom', label: 'Custom Range' }
  ];

  // Calculate report statistics
  const reportStats = useMemo(() => {
    if (!chartData || chartData.length === 0) return null;

    const stats = {
      dataPoints: chartData.length,
      timeSpan: dateRange,
      sensors: 5,
      alerts: 3,
      avgPM25: (chartData.reduce((sum, item) => sum + (item.pm25 || 0), 0) / chartData.length).toFixed(1),
      avgPM10: (chartData.reduce((sum, item) => sum + (item.pm10 || 0), 0) / chartData.length).toFixed(1),
      avgTemp: (chartData.reduce((sum, item) => sum + (item.temperature || 0), 0) / chartData.length).toFixed(1),
      avgHumidity: (chartData.reduce((sum, item) => sum + (item.humidity || 0), 0) / chartData.length).toFixed(1),
      avgSound: (chartData.reduce((sum, item) => sum + (item.sound || 0), 0) / chartData.length).toFixed(1),
      maxPM25: Math.max(...chartData.map(item => item.pm25 || 0)).toFixed(1),
      maxPM10: Math.max(...chartData.map(item => item.pm10 || 0)).toFixed(1),
      maxTemp: Math.max(...chartData.map(item => item.temperature || 0)).toFixed(1),
      maxHumidity: Math.max(...chartData.map(item => item.humidity || 0)).toFixed(1),
      maxSound: Math.max(...chartData.map(item => item.sound || 0)).toFixed(1)
    };

    return stats;
  }, [chartData, dateRange]);

  // Generate compliance status
  const complianceStatus = useMemo(() => {
    if (!sensorData) return null;

    const standards = {
      pm25: { limit: 35, current: sensorData.pm25 },
      pm10: { limit: 150, current: sensorData.pm10 },
      temperature: { min: 18, max: 30, current: sensorData.temperature },
      humidity: { min: 40, max: 60, current: sensorData.humidity },
      sound: { limit: 70, current: sensorData.sound }
    };

    const compliance = {};
    Object.keys(standards).forEach(key => {
      const std = standards[key];
      if (key === 'temperature' || key === 'humidity') {
        compliance[key] = std.current >= std.min && std.current <= std.max;
      } else {
        compliance[key] = std.current <= std.limit;
      }
    });

    const overallCompliance = Object.values(compliance).filter(Boolean).length / Object.keys(compliance).length * 100;

    return { individual: compliance, overall: overallCompliance };
  }, [sensorData]);

  // Handle report generation
  const handleGenerateReport = async () => {
    setGeneratingReport(true);
    
    // Simulate report generation
    setTimeout(() => {
      const reportData = {
        type: selectedReport,
        dateRange,
        format: exportFormat,
        timestamp: new Date().toISOString(),
        data: reportStats
      };
      
      // In a real app, this would generate and download the actual report
      console.log('Generated report:', reportData);
      
      // Create a mock download
      const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${selectedReport}_report_${Date.now()}.${exportFormat}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setGeneratingReport(false);
    }, 2000);
  };

  // Report Summary Card Component
  const ReportSummaryCard = ({ title, value, unit, icon, status = 'normal' }) => (
    <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 shadow-2xl">
      <div className="flex items-center justify-between mb-4">
        <div className="text-3xl">{icon}</div>
        <div className={`w-3 h-3 rounded-full ${
          status === 'good' ? 'bg-green-500' : 
          status === 'warning' ? 'bg-yellow-500' : 
          status === 'danger' ? 'bg-red-500' : 'bg-slate-500'
        }`}></div>
      </div>
      <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">{title}</h3>
      <div className="text-3xl font-bold text-white mb-1">{value}</div>
      {unit && <div className="text-slate-400 text-sm">{unit}</div>}
    </div>
  );

  // Environmental Report Content
  const EnvironmentalReportContent = () => (
    <div className="space-y-8">
      {/* Summary Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
        <ReportSummaryCard
          title="Data Points"
          value={reportStats?.dataPoints || 0}
          icon="📊"
          status="good"
        />
        <ReportSummaryCard
          title="Avg PM2.5"
          value={reportStats?.avgPM25 || '--'}
          unit="µg/m³"
          icon="🌫️"
          status={parseFloat(reportStats?.avgPM25) > 35 ? 'danger' : 'good'}
        />
        <ReportSummaryCard
          title="Avg PM10"
          value={reportStats?.avgPM10 || '--'}
          unit="µg/m³"
          icon="💨"
          status={parseFloat(reportStats?.avgPM10) > 100 ? 'danger' : 'good'}
        />
        <ReportSummaryCard
          title="Avg Temperature"
          value={reportStats?.avgTemp || '--'}
          unit="°C"
          icon="🌡️"
          status="good"
        />
        <ReportSummaryCard
          title="Avg Humidity"
          value={reportStats?.avgHumidity || '--'}
          unit="%"
          icon="💧"
          status="good"
        />
      </div>

      {/* Detailed Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl">
          <h3 className="text-2xl font-bold text-white mb-6">Air Quality Trends</h3>
          <Chart
            data={chartData}
            dataKey="pm25"
            title="PM2.5 & PM10 Levels"
            color="#ef4444"
          />
        </div>
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl">
          <h3 className="text-2xl font-bold text-white mb-6">Climate Conditions</h3>
          <Chart
            data={chartData}
            dataKey="temperature"
            title="Temperature & Humidity"
            color="#f59e0b"
          />
        </div>
      </div>

      {/* Peak Values Table */}
      <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl">
        <h3 className="text-2xl font-bold text-white mb-6">Peak Values Summary</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-slate-400 font-medium py-3">Parameter</th>
                <th className="text-slate-400 font-medium py-3">Average</th>
                <th className="text-slate-400 font-medium py-3">Peak Value</th>
                <th className="text-slate-400 font-medium py-3">Unit</th>
                <th className="text-slate-400 font-medium py-3">Status</th>
              </tr>
            </thead>
            <tbody className="text-white">
              <tr className="border-b border-slate-800">
                <td className="py-4 flex items-center"><span className="mr-2">🌫️</span>PM2.5</td>
                <td className="py-4">{reportStats?.avgPM25}</td>
                <td className="py-4">{reportStats?.maxPM25}</td>
                <td className="py-4">µg/m³</td>
                <td className="py-4">
                  <span className={`px-2 py-1 rounded text-xs ${
                    parseFloat(reportStats?.maxPM25) > 55 ? 'bg-red-500/20 text-red-400' : 
                    parseFloat(reportStats?.maxPM25) > 35 ? 'bg-yellow-500/20 text-yellow-400' : 
                    'bg-green-500/20 text-green-400'
                  }`}>
                    {parseFloat(reportStats?.maxPM25) > 55 ? 'Poor' : 
                     parseFloat(reportStats?.maxPM25) > 35 ? 'Moderate' : 'Good'}
                  </span>
                </td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-4 flex items-center"><span className="mr-2">💨</span>PM10</td>
                <td className="py-4">{reportStats?.avgPM10}</td>
                <td className="py-4">{reportStats?.maxPM10}</td>
                <td className="py-4">µg/m³</td>
                <td className="py-4">
                  <span className={`px-2 py-1 rounded text-xs ${
                    parseFloat(reportStats?.maxPM10) > 150 ? 'bg-red-500/20 text-red-400' : 
                    parseFloat(reportStats?.maxPM10) > 100 ? 'bg-yellow-500/20 text-yellow-400' : 
                    'bg-green-500/20 text-green-400'
                  }`}>
                    {parseFloat(reportStats?.maxPM10) > 150 ? 'Poor' : 
                     parseFloat(reportStats?.maxPM10) > 100 ? 'Moderate' : 'Good'}
                  </span>
                </td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-4 flex items-center"><span className="mr-2">🌡️</span>Temperature</td>
                <td className="py-4">{reportStats?.avgTemp}</td>
                <td className="py-4">{reportStats?.maxTemp}</td>
                <td className="py-4">°C</td>
                <td className="py-4">
                  <span className="px-2 py-1 rounded text-xs bg-green-500/20 text-green-400">Normal</span>
                </td>
              </tr>
              <tr className="border-b border-slate-800">
                <td className="py-4 flex items-center"><span className="mr-2">💧</span>Humidity</td>
                <td className="py-4">{reportStats?.avgHumidity}</td>
                <td className="py-4">{reportStats?.maxHumidity}</td>
                <td className="py-4">%</td>
                <td className="py-4">
                  <span className="px-2 py-1 rounded text-xs bg-green-500/20 text-green-400">Normal</span>
                </td>
              </tr>
              <tr>
                <td className="py-4 flex items-center"><span className="mr-2">🔊</span>Sound Level</td>
                <td className="py-4">{reportStats?.avgSound}</td>
                <td className="py-4">{reportStats?.maxSound}</td>
                <td className="py-4">dB</td>
                <td className="py-4">
                  <span className={`px-2 py-1 rounded text-xs ${
                    parseFloat(reportStats?.maxSound) > 70 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-green-500/20 text-green-400'
                  }`}>
                    {parseFloat(reportStats?.maxSound) > 70 ? 'Elevated' : 'Normal'}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // Compliance Report Content
  const ComplianceReportContent = () => (
    <div className="space-y-8">
      {/* Overall Compliance */}
      <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl">
        <h3 className="text-2xl font-bold text-white mb-6">Overall Compliance Status</h3>
        <div className="flex items-center justify-center">
          <div className="relative w-32 h-32">
            <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="#10b981"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={`${(complianceStatus?.overall || 0) * 2.51} 251`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-3xl font-bold text-white">
                {Math.round(complianceStatus?.overall || 0)}%
              </span>
            </div>
          </div>
        </div>
        <p className="text-center text-slate-400 mt-4">
          Environmental Standards Compliance
        </p>
      </div>

      {/* Individual Compliance */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {complianceStatus && Object.keys(complianceStatus.individual).map(sensor => (
          <div key={sensor} className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-white font-semibold capitalize">
                {sensor.replace(/([A-Z])/g, ' $1')}
              </h4>
              <div className={`w-4 h-4 rounded-full ${
                complianceStatus.individual[sensor] ? 'bg-green-500' : 'bg-red-500'
              }`}></div>
            </div>
            <div className={`text-lg font-bold ${
              complianceStatus.individual[sensor] ? 'text-green-400' : 'text-red-400'
            }`}>
              {complianceStatus.individual[sensor] ? 'COMPLIANT' : 'NON-COMPLIANT'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Render report content based on selected type
  const renderReportContent = () => {
    switch (selectedReport) {
      case 'environmental':
        return <EnvironmentalReportContent />;
      case 'compliance':
        return <ComplianceReportContent />;
      case 'air_quality':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl">
              <Chart data={chartData} dataKey="pm25" title="PM2.5 Analysis" color="#ef4444" />
            </div>
            <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl">
              <Chart data={chartData} dataKey="pm10" title="PM10 Analysis" color="#f97316" />
            </div>
          </div>
        );
      case 'climate':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl">
              <Chart data={chartData} dataKey="temperature" title="Temperature Analysis" color="#f59e0b" />
            </div>
            <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl">
              <Chart data={chartData} dataKey="humidity" title="Humidity Analysis" color="#06b6d4" />
            </div>
          </div>
        );
      default:
        return <EnvironmentalReportContent />;
    }
  };

  if (error) {
    return (
      <div className="p-8">
        <div className="text-center py-20">
          <div className="text-red-500 text-6xl mb-4">📋</div>
          <h2 className="text-red-400 text-2xl font-bold mb-2">Reports System Unavailable</h2>
          <p className="text-slate-400">Unable to load report data. Please check your connection.</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="flex justify-center items-center py-20">
          <div className="text-cyan-400 text-lg">Loading Reports System...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      {/* Reports Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Environmental Reports</h1>
          <p className="text-slate-400 text-lg">Comprehensive environmental monitoring reports and analytics</p>
        </div>
        
        {/* Report Controls */}
        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
          <select 
            value={selectedReport}
            onChange={(e) => setSelectedReport(e.target.value)}
            className="px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
          >
            {reportTypes.map(report => (
              <option key={report.id} value={report.id}>{report.name}</option>
            ))}
          </select>
          
          <select 
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
          >
            {dateRanges.map(range => (
              <option key={range.value} value={range.value}>{range.label}</option>
            ))}
          </select>

          <select 
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value)}
            className="px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
          >
            <option value="pdf">PDF Report</option>
            <option value="xlsx">Excel Sheet</option>
            <option value="csv">CSV Data</option>
            <option value="json">JSON Data</option>
          </select>

          <button
            onClick={handleGenerateReport}
            disabled={generatingReport}
            className="px-6 py-2 bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-600 text-white rounded-lg transition-colors flex items-center space-x-2"
          >
            {generatingReport ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Generating...</span>
              </>
            ) : (
              <>
                <span>📥</span>
                <span>Generate Report</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Report Type Tabs */}
      <div className="flex flex-wrap gap-4">
        {reportTypes.map(report => (
          <button
            key={report.id}
            onClick={() => setSelectedReport(report.id)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedReport === report.id
                ? 'bg-cyan-500 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
            }`}
          >
            <span>{report.icon}</span>
            <span>{report.name}</span>
          </button>
        ))}
      </div>

      {/* Report Content */}
      <div className="bg-gradient-to-r from-slate-900/50 to-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-white">
            {reportTypes.find(r => r.id === selectedReport)?.name}
          </h2>
          <div className="text-slate-400 text-sm">
            Generated: {new Date().toLocaleString()}
          </div>
        </div>
        
        {renderReportContent()}
      </div>

      {/* Report Summary Footer */}
      <div className="bg-gradient-to-r from-slate-900/80 to-slate-800/80 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl">
        <h3 className="text-2xl font-bold text-white mb-6">Report Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-center">
          <div>
            <div className="text-3xl mb-2">📊</div>
            <div className="text-2xl font-bold text-cyan-400">{reportStats?.dataPoints || 0}</div>
            <div className="text-slate-400">Data Points</div>
          </div>
          <div>
            <div className="text-3xl mb-2">🌍</div>
            <div className="text-2xl font-bold text-green-400">5</div>
            <div className="text-slate-400">Sensors Active</div>
          </div>
          <div>
            <div className="text-3xl mb-2">⏱️</div>
            <div className="text-2xl font-bold text-blue-400">{dateRange}</div>
            <div className="text-slate-400">Time Range</div>
          </div>
          <div>
            <div className="text-3xl mb-2">📈</div>
            <div className="text-2xl font-bold text-purple-400">{Math.round(complianceStatus?.overall || 0)}%</div>
            <div className="text-slate-400">Compliance</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
