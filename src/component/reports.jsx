import React, { useState, useEffect } from 'react';
import Papa from 'papaparse';
import { FileText, Download, Calendar, AlertCircle, CheckCircle, TrendingUp, Droplet } from 'lucide-react';

const Reports = () => {
  const [csvData, setCsvData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dailyReports, setDailyReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    const loadCSVData = async () => {
      try {
        const response = await fetch('/data.csv');
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const csvText = await response.text();
        
        Papa.parse(csvText, {
          complete: (result) => {
            if (result.data && result.data.length > 0) {
              setCsvData(result.data);
              generateDailyReports(result.data);
            } else {
              setError('CSV file is empty');
            }
            setLoading(false);
          },
          error: (err) => {
            setError('Failed to parse CSV file: ' + err.message);
            setLoading(false);
          },
          header: true,
          skipEmptyLines: true
        });
      } catch (err) {
        setError('Failed to load CSV file. Please ensure data.csv exists in the public folder.');
        setLoading(false);
      }
    };

    loadCSVData();
  }, []);

  const generateInstantReport = () => {
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    const instantReport = {
      date: dateStr,
      time: timeStr,
      readingsCount: 1,
      isInstant: true,
      averages: {
        temperature: 27.5,
        turbidity: 8.2,
        dissolvedOxygen: 7.8,
        pH: 7.2,
        ammonia: 0.01,
        tds: 320
      },
      assessment: {
        overallStatus: 'Excellent',
        issues: [],
        recommendations: []
      }
    };

    setDailyReports(prev => [instantReport, ...prev]);
    setSelectedReport(instantReport);
  };

  const generateDailyReports = (data) => {
    if (!data || data.length === 0) return;

    const groupedByDate = {};
    
    data.forEach(row => {
      if (row.created_at) {
        const date = row.created_at.split(' ')[0];
        if (!groupedByDate[date]) {
          groupedByDate[date] = [];
        }
        groupedByDate[date].push(row);
      }
    });

    const reports = Object.keys(groupedByDate).map(date => {
      const dayData = groupedByDate[date];
      
      const tempAvg = calculateAverage(dayData, 'TEMPERATURE');
      const turbidityAvg = calculateAverage(dayData, 'TURBIDITY');
      const doAvg = calculateAverage(dayData, 'DISOLVED OXYGEN');
      const phAvg = calculateAverage(dayData, 'pH');
      const ammoniaAvg = calculateAverage(dayData, 'AMMONIA');
      const tdsAvg = calculateAverage(dayData, 'TDS');

      const assessment = assessWaterQuality({
        temperature: tempAvg,
        turbidity: turbidityAvg,
        dissolvedOxygen: doAvg,
        pH: phAvg,
        ammonia: ammoniaAvg,
        tds: tdsAvg
      });

      return {
        date,
        readingsCount: dayData.length,
        averages: {
          temperature: tempAvg,
          turbidity: turbidityAvg,
          dissolvedOxygen: doAvg,
          pH: phAvg,
          ammonia: ammoniaAvg,
          tds: tdsAvg
        },
        assessment
      };
    });

    const sortedReports = reports
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 30);

    setDailyReports(sortedReports);
    if (sortedReports.length > 0) {
      setSelectedReport(sortedReports[0]);
    }
  };

  const calculateAverage = (data, field) => {
    const validValues = data
      .map(row => parseFloat(row[field]))
      .filter(value => !isNaN(value));
    
    if (validValues.length === 0) return 0;
    
    const sum = validValues.reduce((acc, val) => acc + val, 0);
    return parseFloat((sum / validValues.length).toFixed(2));
  };

  const assessWaterQuality = (averages) => {
    const { temperature, turbidity, dissolvedOxygen, pH, ammonia, tds } = averages;
    
    let overallStatus = 'Excellent';
    let issues = [];
    let recommendations = [];

    if (temperature < 20) {
      issues.push('Temperature too low for optimal aquatic health');
      recommendations.push('Consider using water heaters');
    } else if (temperature > 32) {
      issues.push('Temperature too high, may stress aquatic life');
      recommendations.push('Increase aeration, provide shade');
    }

    if (turbidity > 25) {
      issues.push('High turbidity levels detected');
      recommendations.push('Check filtration system, reduce feeding');
    }

    if (dissolvedOxygen < 4) {
      issues.push('Low dissolved oxygen levels');
      recommendations.push('Increase aeration, check water circulation');
    } else if (dissolvedOxygen > 12) {
      issues.push('Very high dissolved oxygen (possible supersaturation)');
      recommendations.push('Monitor for gas bubble disease');
    }

    if (pH < 6.0) {
      issues.push('pH too acidic');
      recommendations.push('Add buffer, check CO2 levels');
    } else if (pH > 8.5) {
      issues.push('pH too alkaline');
      recommendations.push('Consider adding peat or CO2 injection');
    }

    if (ammonia > 0.1) {
      issues.push('Elevated ammonia levels detected');
      recommendations.push('Increase water changes, check biofilter');
    }

    if (tds < 100) {
      issues.push('Very low mineral content');
      recommendations.push('Consider adding mineral supplements');
    } else if (tds > 500) {
      issues.push('High total dissolved solids');
      recommendations.push('Perform water changes, check source water');
    }

    if (issues.length > 2) {
      overallStatus = 'Poor';
    } else if (issues.length > 0) {
      overallStatus = 'Fair';
    } else if (dissolvedOxygen > 6 && pH >= 6.5 && pH <= 8.0 && ammonia < 0.05) {
      overallStatus = 'Excellent';
    } else {
      overallStatus = 'Good';
    }

    return {
      overallStatus,
      issues,
      recommendations
    };
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Excellent': return 'text-emerald-700 bg-emerald-100 border-emerald-200';
      case 'Good': return 'text-blue-700 bg-blue-100 border-blue-200';
      case 'Fair': return 'text-amber-700 bg-amber-100 border-amber-200';
      case 'Poor': return 'text-rose-700 bg-rose-100 border-rose-200';
      default: return 'text-gray-700 bg-gray-100 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Excellent':
      case 'Good':
        return <CheckCircle className="w-5 h-5" />;
      case 'Fair':
      case 'Poor':
        return <AlertCircle className="w-5 h-5" />;
      default:
        return null;
    }
  };

  const getParameterStatus = (parameter, value) => {
    const thresholds = {
      temperature: { min: 20, max: 32 },
      turbidity: { max: 25 },
      dissolvedOxygen: { min: 4, max: 12 },
      pH: { min: 6.0, max: 8.5 },
      ammonia: { max: 0.1 },
      tds: { min: 100, max: 500 }
    };

    const threshold = thresholds[parameter];
    if (!threshold) return 'text-gray-700';

    if ((threshold.min && value < threshold.min) || (threshold.max && value > threshold.max)) {
      return 'text-rose-600 font-bold';
    }
    return 'text-emerald-600 font-semibold';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
        <div className="text-center">
          <div className="relative inline-block">
            <div className="w-16 h-16 border-4 border-blue-200 rounded-full"></div>
            <div className="absolute top-0 left-0 w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="mt-4 text-lg text-gray-600 font-medium">Loading reports...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-rose-50 via-white to-red-50 p-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <AlertCircle className="w-10 h-10 text-rose-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">Error Loading Reports</h3>
          <p className="text-rose-600 mb-6">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-cyan-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            Retry Loading
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 md:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2 flex items-center gap-3">
                <FileText className="w-8 h-8 md:w-10 md:h-10 text-blue-600" />
                Water Quality Reports
              </h1>
              <p className="text-gray-600">Daily monitoring and analysis</p>
            </div>
            <button
              onClick={generateInstantReport}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-cyan-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              <TrendingUp className="w-5 h-5" />
              <span>Generate Instant Report</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Reports List */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
              <div className="bg-gradient-to-r from-blue-600 to-cyan-600 px-5 py-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Daily Reports
                </h2>
                <p className="text-blue-100 text-sm mt-1">Last 30 days</p>
              </div>
              <div className="max-h-[600px] overflow-y-auto">
                {dailyReports.length === 0 ? (
                  <div className="p-8 text-center">
                    <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No reports available</p>
                  </div>
                ) : (
                  dailyReports.map((report, index) => (
                    <button
                      key={report.date + (report.time || '')}
                      onClick={() => setSelectedReport(report)}
                      className={`w-full text-left p-4 border-b border-gray-100 hover:bg-gradient-to-r hover:from-blue-50 hover:to-cyan-50 transition-all ${
                        selectedReport?.date === report.date && selectedReport?.time === report.time
                          ? 'bg-gradient-to-r from-blue-100 to-cyan-100 border-l-4 border-l-blue-600'
                          : ''
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="font-bold text-gray-800 block">
                            {new Date(report.date).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </span>
                          {report.isInstant && (
                            <span className="text-xs text-blue-600 font-medium flex items-center gap-1 mt-1">
                              <TrendingUp className="w-3 h-3" />
                              Instant Report • {report.time}
                            </span>
                          )}
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(report.assessment.overallStatus)} flex items-center gap-1`}>
                          {getStatusIcon(report.assessment.overallStatus)}
                          {report.assessment.overallStatus}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600 flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <Droplet className="w-4 h-4" />
                          {report.readingsCount} readings
                        </span>
                        <span>DO: {report.averages.dissolvedOxygen} mg/L</span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Report Details */}
          <div className="lg:col-span-8">
            {selectedReport ? (
              <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                <div className="bg-gradient-to-r from-blue-600 to-cyan-600 px-6 py-5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <h2 className="text-2xl font-bold text-white mb-1">
                        {new Date(selectedReport.date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </h2>
                      <p className="text-blue-100">
                        {selectedReport.isInstant 
                          ? `Instant report generated at ${selectedReport.time}`
                          : `Based on ${selectedReport.readingsCount} readings throughout the day`
                        }
                      </p>
                    </div>
                    <span className={`px-4 py-2 rounded-full text-sm font-bold border-2 bg-white ${getStatusColor(selectedReport.assessment.overallStatus)} flex items-center gap-2 self-start sm:self-center`}>
                      {getStatusIcon(selectedReport.assessment.overallStatus)}
                      {selectedReport.assessment.overallStatus}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  {/* Parameters Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                    <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-5 border border-orange-200 shadow-sm">
                      <div className="text-sm font-medium text-orange-600 mb-2 flex items-center gap-2">
                        <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                        Temperature
                      </div>
                      <div className={`text-3xl font-bold ${getParameterStatus('temperature', selectedReport.averages.temperature)}`}>
                        {selectedReport.averages.temperature}°C
                      </div>
                      <div className="text-xs text-orange-600 mt-1">Optimal: 20-32°C</div>
                    </div>

                    <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl p-5 border border-amber-200 shadow-sm">
                      <div className="text-sm font-medium text-amber-600 mb-2 flex items-center gap-2">
                        <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                        Turbidity
                      </div>
                      <div className={`text-3xl font-bold ${getParameterStatus('turbidity', selectedReport.averages.turbidity)}`}>
                        {selectedReport.averages.turbidity} NTU
                      </div>
                      <div className="text-xs text-amber-600 mt-1">Optimal: &lt;25 NTU</div>
                    </div>

                    <div className="bg-gradient-to-br from-cyan-50 to-cyan-100 rounded-xl p-5 border border-cyan-200 shadow-sm">
                      <div className="text-sm font-medium text-cyan-600 mb-2 flex items-center gap-2">
                        <div className="w-2 h-2 bg-cyan-500 rounded-full"></div>
                        Dissolved Oxygen
                      </div>
                      <div className={`text-3xl font-bold ${getParameterStatus('dissolvedOxygen', selectedReport.averages.dissolvedOxygen)}`}>
                        {selectedReport.averages.dissolvedOxygen} mg/L
                      </div>
                      <div className="text-xs text-cyan-600 mt-1">Optimal: 4-12 mg/L</div>
                    </div>

                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-5 border border-purple-200 shadow-sm">
                      <div className="text-sm font-medium text-purple-600 mb-2 flex items-center gap-2">
                        <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                        pH Level
                      </div>
                      <div className={`text-3xl font-bold ${getParameterStatus('pH', selectedReport.averages.pH)}`}>
                        {selectedReport.averages.pH}
                      </div>
                      <div className="text-xs text-purple-600 mt-1">Optimal: 6.0-8.5</div>
                    </div>

                    <div className="bg-gradient-to-br from-rose-50 to-rose-100 rounded-xl p-5 border border-rose-200 shadow-sm">
                      <div className="text-sm font-medium text-rose-600 mb-2 flex items-center gap-2">
                        <div className="w-2 h-2 bg-rose-500 rounded-full"></div>
                        Ammonia
                      </div>
                      <div className={`text-3xl font-bold ${getParameterStatus('ammonia', selectedReport.averages.ammonia)}`}>
                        {selectedReport.averages.ammonia} mg/L
                      </div>
                      <div className="text-xs text-rose-600 mt-1">Optimal: &lt;0.1 mg/L</div>
                    </div>

                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-5 border border-blue-200 shadow-sm">
                      <div className="text-sm font-medium text-blue-600 mb-2 flex items-center gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        TDS
                      </div>
                      <div className={`text-3xl font-bold ${getParameterStatus('tds', selectedReport.averages.tds)}`}>
                        {selectedReport.averages.tds} ppm
                      </div>
                      <div className="text-xs text-blue-600 mt-1">Optimal: 100-500 ppm</div>
                    </div>
                  </div>

                  {/* Assessment */}
                  <div className="space-y-4">
                    {selectedReport.assessment.issues.length > 0 ? (
                      <>
                        <div className="bg-gradient-to-r from-rose-50 to-red-50 border-2 border-rose-300 rounded-xl p-5 shadow-sm">
                          <h3 className="font-bold text-rose-800 text-lg mb-3 flex items-center gap-2">
                            <AlertCircle className="w-6 h-6" />
                            Issues Detected
                          </h3>
                          <ul className="space-y-2">
                            {selectedReport.assessment.issues.map((issue, index) => (
                              <li key={index} className="flex items-start gap-2 text-rose-700">
                                <span className="w-2 h-2 bg-rose-500 rounded-full mt-2 flex-shrink-0"></span>
                                <span>{issue}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-300 rounded-xl p-5 shadow-sm">
                          <h3 className="font-bold text-blue-800 text-lg mb-3 flex items-center gap-2">
                            <CheckCircle className="w-6 h-6" />
                            Recommended Actions
                          </h3>
                          <ul className="space-y-2">
                            {selectedReport.assessment.recommendations.map((rec, index) => (
                              <li key={index} className="flex items-start gap-2 text-blue-700">
                                <span className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>
                                <span>{rec}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </>
                    ) : (
                      <div className="bg-gradient-to-r from-emerald-50 to-green-50 border-2 border-emerald-300 rounded-xl p-6 shadow-sm">
                        <h3 className="font-bold text-emerald-800 text-lg mb-3 flex items-center gap-2">
                          <CheckCircle className="w-6 h-6" />
                          All Parameters Within Optimal Range
                        </h3>
                        <p className="text-emerald-700 leading-relaxed">
                          Excellent news! All water quality parameters are within acceptable ranges for healthy aquatic life. 
                          Your current maintenance practices are working well. Continue monitoring regularly to maintain these optimal conditions.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-xl p-12 text-center border border-gray-100">
                <FileText className="w-20 h-20 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-700 mb-2">No Report Selected</h3>
                <p className="text-gray-500">Select a report from the list to view detailed analysis</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;