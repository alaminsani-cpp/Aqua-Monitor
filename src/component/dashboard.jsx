import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, onValue, off } from 'firebase/database';
import { TrendingUp, AlertTriangle, Info, X, Thermometer, Droplets, Gauge, Zap } from 'lucide-react';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBS1fQp_IiKYathcRfU0ta4CxuIiyjYTYU",
  authDomain: "aqua-monitor-sani.firebaseapp.com",
  databaseURL: "https://aqua-monitor-sani-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "aqua-monitor-sani",
  storageBucket: "aqua-monitor-sani.firebasestorage.app",
  messagingSenderId: "593544808741",
  appId: "1:593544808741:web:65f34ee7a39ea749a472cc"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

const Dashboard = () => {
  const [sensorData, setSensorData] = useState({
    pH: 7.2,
    TDS: 450,
    turbidity: 2.1,
    temperature: 24
  });
  const [calculatedData, setCalculatedData] = useState({
    dissolvedOxygen: 85,
    ammonia: 0.8,
    wqi: 78,
    nitrite: 0.02,
    alkalinity: 120,
    viscosity: 1.0
  });
  const [activeTimeTab, setActiveTimeTab] = useState('1H');
  const [alerts, setAlerts] = useState([
    {
      id: 1,
      type: 'critical',
      title: 'Critical Ammonia Level',
      description: 'Tank C1 - 0.8 PPM detected',
      time: '2 min ago',
      icon: AlertTriangle
    },
    {
      id: 2,
      type: 'warning',
      title: 'TDS Warning',
      description: 'Tank B1 - Monitor closely',
      time: '15 min ago',
      icon: AlertTriangle
    },
    {
      id: 3,
      type: 'info',
      title: 'Feeding Schedule',
      description: 'Next feeding in 45 minutes',
      time: '1 hour ago',
      icon: Info
    }
  ]);
  const [systemControls, setSystemControls] = useState([
    { id: 'aerator', name: 'Aerator Tank A1', status: true },
    { id: 'feeder', name: 'Auto Feeder', status: true },
    { id: 'pump', name: 'Water Pump', status: false }
  ]);

  useEffect(() => {
    const dataRef = ref(database, 'fishfarm/latest');
    
    const handleData = (snapshot) => {
      const data = snapshot.val();
      console.log('Firebase data received:', data); // Debug log
      
      if (data) {
        const newSensorData = {
          pH: Number(data.ph) || 7.2,
          TDS: Number(data.tds) || 450,
          turbidity: Number(data.turbidity) || 2.1,
          temperature: Number(data.temp) || 24
        };
        
        console.log('Processed sensor data:', newSensorData); // Debug log
        
        setSensorData(newSensorData);
        calculateDerivedValues(newSensorData);
      }
    };

    onValue(dataRef, handleData, (error) => {
      console.error('Firebase error:', error); // Error log
    });

    return () => off(dataRef, 'value', handleData);
  }, []);

  const calculateDerivedValues = (data) => {
    const { pH, TDS, turbidity, temperature } = data;
    
    // Calculate Dissolved Oxygen (simplified model)
    const dissolvedOxygen = Math.min(100, Math.max(60, 
      85 + (pH - 7.2) * 5 + (temperature - 24) * -2
    ));

    // Calculate Ammonia (simplified model)
    const ammonia = Math.max(0.1, 
      0.8 + (pH - 7.2) * 0.5 + (temperature - 24) * 0.1
    );

    // Calculate Water Quality Index (WQI)
    const wqi = Math.min(100, Math.max(0,
      78 + (pH - 7.2) * 10 + (dissolvedOxygen - 85) * 0.2 - (ammonia - 0.8) * 20
    ));

    // Calculate Nitrite (related to ammonia)
    const nitrite = Math.max(0.01, ammonia * 0.025);

    // Calculate Alkalinity (related to pH and TDS)
    const alkalinity = Math.max(80, 
      120 + (pH - 7.2) * 15 + (TDS - 450) * 0.1
    );

    // Calculate Viscosity (temperature dependent)
    const viscosity = Math.max(0.8, 
      1.0 - (temperature - 24) * 0.02
    );

    setCalculatedData({
      dissolvedOxygen: Math.round(dissolvedOxygen),
      ammonia: parseFloat(ammonia.toFixed(2)),
      wqi: Math.round(wqi),
      nitrite: parseFloat(nitrite.toFixed(3)),
      alkalinity: Math.round(alkalinity),
      viscosity: parseFloat(viscosity.toFixed(2))
    });
  };

  const removeAlert = (id) => {
    setAlerts(alerts.filter(alert => alert.id !== id));
  };

  const toggleSystemControl = (id) => {
    setSystemControls(controls =>
      controls.map(control =>
        control.id === id
          ? { ...control, status: !control.status }
          : control
      )
    );
  };

  const getStatusColor = (value, type) => {
    switch (type) {
      case 'pH':
        return value >= 6.5 && value <= 8.5 ? 'text-green-600' : 'text-red-600';
      case 'dissolvedOxygen':
        return value >= 80 ? 'text-green-600' : value >= 60 ? 'text-yellow-600' : 'text-red-600';
      case 'temperature':
        return value >= 22 && value <= 26 ? 'text-green-600' : 'text-red-600';
      case 'TDS':
        return value <= 400 ? 'text-green-600' : value <= 500 ? 'text-yellow-600' : 'text-red-600';
      case 'turbidity':
        return value <= 5 ? 'text-green-600' : value <= 10 ? 'text-yellow-600' : 'text-red-600';
      case 'ammonia':
        return value <= 0.5 ? 'text-green-600' : value <= 1.0 ? 'text-yellow-600' : 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getStatusText = (value, type) => {
    switch (type) {
      case 'pH':
        return value >= 6.5 && value <= 8.5 ? 'Optimal' : 'Out of Range';
      case 'dissolvedOxygen':
        return value >= 80 ? 'Optimal' : value >= 60 ? 'Adequate' : 'Low';
      case 'temperature':
        return value >= 22 && value <= 26 ? 'Optimal' : 'Out of Range';
      case 'TDS':
        return value <= 400 ? 'Good' : value <= 500 ? 'Monitor Closely' : 'High';
      case 'turbidity':
        return value <= 5 ? 'Clear Water' : value <= 10 ? 'Slightly Cloudy' : 'Cloudy';
      case 'ammonia':
        return value <= 0.5 ? 'Safe' : value <= 1.0 ? 'Elevated' : 'Critical Level';
      default:
        return 'Normal';
    }
  };

  const getAlertBorderColor = (type) => {
    switch (type) {
      case 'critical': return 'border-red-200';
      case 'warning': return 'border-yellow-200';
      case 'info': return 'border-blue-200';
      default: return 'border-gray-200';
    }
  };

  const getAlertBgColor = (type) => {
    switch (type) {
      case 'critical': return 'bg-red-50';
      case 'warning': return 'bg-yellow-50';
      case 'info': return 'bg-blue-50';
      default: return 'bg-gray-50';
    }
  };

  const getAlertIconColor = (type) => {
    switch (type) {
      case 'critical': return 'text-red-600';
      case 'warning': return 'text-yellow-600';
      case 'info': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
        <div className="text-sm text-gray-500">
          Real-time Monitoring • System Online
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* pH Level Card */}
        <div className="bg-white rounded-lg shadow p-4 relative">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="text-sm text-gray-500">pH Level</p>
              <p className="text-2xl font-bold text-gray-800">{sensorData.pH}</p>
            </div>
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          </div>
          <p className="text-xs text-gray-600 mb-2">Range: 6.5-8.5</p>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-green-500 h-2 rounded-full"
              style={{ width: `${((sensorData.pH - 6.0) / (9.0 - 6.0)) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Dissolved Oxygen Card */}
        <div className="bg-white rounded-lg shadow p-4 relative">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="text-sm text-gray-500">Dissolved Oxygen</p>
              <p className="text-2xl font-bold text-gray-800">{calculatedData.dissolvedOxygen}%</p>
            </div>
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-xs text-gray-600 mb-2">Optimal: &gt;80%</p>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-green-500 h-2 rounded-full"
              style={{ width: `${calculatedData.dissolvedOxygen}%` }}
            ></div>
          </div>
        </div>

        {/* Water Temperature Card */}
        <div className="bg-white rounded-lg shadow p-4 relative">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="text-sm text-gray-500">Water Temperature</p>
              <p className="text-2xl font-bold text-gray-800">{sensorData.temperature}°C</p>
            </div>
            <Thermometer className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-xs text-gray-600 mb-2">Range: 22-26°C</p>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-yellow-500 h-2 rounded-full"
              style={{ width: `${((sensorData.temperature - 20) / (30 - 20)) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* TDS Card */}
        <div className="bg-white rounded-lg shadow p-4 relative">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="text-sm text-gray-500">TDS</p>
              <p className="text-2xl font-bold text-gray-800">{sensorData.TDS}</p>
            </div>
            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
          </div>
          <p className="text-xs text-gray-600 mb-2">PPM</p>
          <p className="text-sm font-medium text-yellow-600">Monitor Closely</p>
        </div>

        {/* Turbidity Card */}
        <div className="bg-white rounded-lg shadow p-4 relative">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="text-sm text-gray-500">Turbidity</p>
              <p className="text-2xl font-bold text-gray-800">{sensorData.turbidity}</p>
            </div>
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          </div>
          <p className="text-xs text-gray-600 mb-2">NTU</p>
          <p className="text-sm font-medium text-green-600">Clear Water</p>
        </div>

        {/* Ammonia Level Card */}
        <div className="bg-white rounded-lg shadow p-4 relative">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="text-sm text-gray-500">Ammonia Level</p>
              <p className="text-2xl font-bold text-gray-800">{calculatedData.ammonia}</p>
            </div>
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
          </div>
          <p className="text-xs text-gray-600 mb-2">PPM</p>
          <p className="text-sm font-medium text-red-600">Critical Level</p>
        </div>

        {/* WQI Card */}
        <div className="bg-white rounded-lg shadow p-4 relative">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="text-sm text-gray-500">Water Quality Index</p>
              <p className="text-2xl font-bold text-gray-800">{calculatedData.wqi}</p>
            </div>
            <Gauge className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-xs text-gray-600 mb-2">0-100 Scale</p>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-500 h-2 rounded-full"
              style={{ width: `${calculatedData.wqi}%` }}
            ></div>
          </div>
        </div>

        {/* Nitrite Card */}
        <div className="bg-white rounded-lg shadow p-4 relative">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="text-sm text-gray-500">Nitrite</p>
              <p className="text-2xl font-bold text-gray-800">{calculatedData.nitrite}</p>
            </div>
            <Droplets className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-xs text-gray-600 mb-2">PPM</p>
          <p className="text-sm font-medium text-green-600">Safe Level</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Real-time Monitoring Chart */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-800">Real-time Monitoring</h3>
            <div className="flex space-x-2">
              {['1H', '6H', '24H', '7D'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTimeTab(tab)}
                  className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                    activeTimeTab === tab
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Chart Placeholder */}
          <div className="bg-gray-50 rounded-lg p-8 text-center">
            <div className="w-full h-64 bg-gradient-to-b from-gray-100 to-gray-200 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500 font-medium">Real-time Chart</p>
                <p className="text-sm text-gray-400">pH, Temperature, DO, TDS trends</p>
              </div>
            </div>
            <div className="flex justify-center space-x-6 mt-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm text-gray-600">pH Level</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Temperature</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Dissolved Oxygen</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-sm text-gray-600">TDS</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Alerts & Notifications */}
          <div className="bg-white rounded-lg shadow">
            <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800">Alerts & Notifications</h3>
            </div>
            <div className="p-4 space-y-3">
              {alerts.map((alert) => {
                const Icon = alert.icon;
                return (
                  <div
                    key={alert.id}
                    className={`p-3 rounded-lg border ${getAlertBorderColor(alert.type)} ${getAlertBgColor(alert.type)}`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex space-x-3">
                        <Icon className={`w-5 h-5 mt-0.5 ${getAlertIconColor(alert.type)}`} />
                        <div>
                          <p className="font-medium text-gray-800">{alert.title}</p>
                          <p className="text-sm text-gray-600">{alert.description}</p>
                          <p className="text-xs text-gray-500 mt-1">{alert.time}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => removeAlert(alert.id)}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* System Controls */}
          <div className="bg-white rounded-lg shadow">
            <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800">System Controls</h3>
            </div>
            <div className="p-4 space-y-4">
              {systemControls.map((control) => (
                <div key={control.id} className="flex justify-between items-center">
                  <div className="flex items-center space-x-3">
                    <Zap className="w-5 h-5 text-gray-500" />
                    <span className="text-gray-700">{control.name}</span>
                  </div>
                  <button
                    onClick={() => toggleSystemControl(control.id)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      control.status ? 'bg-green-500' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        control.status ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;