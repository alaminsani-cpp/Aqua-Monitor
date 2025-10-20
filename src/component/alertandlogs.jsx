// AlertAndLogs.jsx
import React, { useState } from 'react';
import { 
  AlertTriangle, 
  ChevronDown, 
  ChevronUp, 
  Clock, 
  Info, 
  AlertCircle,
  CheckCircle,
  XCircle,
  Filter,
  Search,
  Calendar,
  Droplets,
  Thermometer,
  Gauge,
  Zap
} from 'lucide-react';

const AlertAndLogs = () => {
  const [expandedAlert, setExpandedAlert] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Sample alert data
  const alerts = [
    {
      id: 1,
      title: 'Critical Ammonia Level Detected',
      severity: 'high',
      status: 'active',
      parameter: 'ammonia',
      value: '0.8 PPM',
      threshold: '0.5 PPM',
      description: 'Ammonia levels have exceeded the safe threshold for fish health. Immediate action required to prevent fish stress and mortality.',
      probableCause: 'Overfeeding, inadequate filtration, or accumulation of organic waste in the system.',
      organicSolution: 'Increase water changes (25-30%), add beneficial bacteria supplements, introduce aquatic plants like water lettuce or hornwort to absorb excess nutrients.',
      inorganicSolution: 'Use ammonia neutralizers, increase aeration, temporarily reduce feeding, consider adding zeolite to filtration system.',
      timestamp: '2024-01-15T14:30:00Z',
      location: 'Tank C1',
      duration: '45 minutes',
      trend: 'increasing'
    },
    {
      id: 2,
      title: 'Low Dissolved Oxygen Level',
      severity: 'high',
      status: 'active',
      parameter: 'dissolvedOxygen',
      value: '58%',
      threshold: '60%',
      description: 'Dissolved oxygen levels have dropped below the minimum safe level for fish respiration.',
      probableCause: 'High water temperature, overstocking, algal bloom die-off, or inadequate aeration.',
      organicSolution: 'Add more aquatic plants, reduce stocking density, perform partial water change with cooler water.',
      inorganicSolution: 'Increase aeration immediately, add hydrogen peroxide (carefully measured), use oxygen tablets in emergency.',
      timestamp: '2024-01-15T13:15:00Z',
      location: 'Tank A2',
      duration: '2 hours',
      trend: 'stable'
    },
    {
      id: 3,
      title: 'pH Level Out of Range',
      severity: 'medium',
      status: 'resolved',
      parameter: 'pH',
      value: '8.8',
      threshold: '8.5',
      description: 'pH levels have risen above the optimal range, potentially affecting fish metabolism and ammonia toxicity.',
      probableCause: 'High alkalinity source water, buildup of organic waste, or inadequate buffering capacity.',
      organicSolution: 'Add peat moss to filter, use almond leaves, increase CO2 injection if planted tank.',
      inorganicSolution: 'Use pH down solutions carefully, add phosphate buffer, perform partial water change with RO water.',
      timestamp: '2024-01-15T10:45:00Z',
      location: 'Main System',
      duration: '30 minutes',
      trend: 'decreasing'
    },
    {
      id: 4,
      title: 'Water Temperature High',
      severity: 'medium',
      status: 'active',
      parameter: 'temperature',
      value: '29°C',
      threshold: '28°C',
      description: 'Water temperature has exceeded the optimal range for current fish species.',
      probableCause: 'Ambient temperature rise, equipment malfunction, or direct sunlight exposure.',
      organicSolution: 'Increase surface agitation, add floating plants for shade, partial water change with cooler water.',
      inorganicSolution: 'Use aquarium chiller, add ice packs in bags, increase room ventilation.',
      timestamp: '2024-01-15T12:20:00Z',
      location: 'Tank B3',
      duration: '1 hour',
      trend: 'increasing'
    },
    {
      id: 5,
      title: 'TDS Level Elevated',
      severity: 'medium',
      status: 'active',
      parameter: 'TDS',
      value: '650 PPM',
      threshold: '500 PPM',
      description: 'Total Dissolved Solids have accumulated beyond recommended levels.',
      probableCause: 'Evaporation, overfeeding, or mineral buildup from source water.',
      organicSolution: 'Increase water change frequency, add fast-growing plants to absorb nutrients.',
      inorganicSolution: 'Use reverse osmosis water for changes, install DI filter, use water conditioners.',
      timestamp: '2024-01-15T09:30:00Z',
      location: 'System Wide',
      duration: '4 hours',
      trend: 'stable'
    },
    {
      id: 6,
      title: 'Turbidity Increase',
      severity: 'low',
      status: 'resolved',
      parameter: 'turbidity',
      value: '12 NTU',
      threshold: '10 NTU',
      description: 'Water clarity has decreased due to suspended particles.',
      probableCause: 'Algal bloom, sediment disturbance, or bacterial bloom.',
      organicSolution: 'Add daphnia culture, increase filter maintenance, reduce feeding temporarily.',
      inorganicSolution: 'Use water clarifiers, increase mechanical filtration, UV sterilizer treatment.',
      timestamp: '2024-01-14T16:45:00Z',
      location: 'Tank D1',
      duration: '15 minutes',
      trend: 'decreasing'
    },
    {
      id: 7,
      title: 'Nitrite Spike Detected',
      severity: 'high',
      status: 'active',
      parameter: 'nitrite',
      value: '0.25 PPM',
      threshold: '0.1 PPM',
      description: 'Nitrite levels have increased, indicating potential filter issues or new tank syndrome.',
      probableCause: 'Incomplete nitrogen cycle, overstocking, or filter media disturbance.',
      organicSolution: 'Add established filter media from healthy tank, increase water changes, reduce feeding.',
      inorganicSolution: 'Use nitrite neutralizing products, add salt (1 tsp per gallon), increase aeration.',
      timestamp: '2024-01-15T11:10:00Z',
      location: 'Quarantine Tank',
      duration: '3 hours',
      trend: 'increasing'
    },
    {
      id: 8,
      title: 'Alkalinity Low',
      severity: 'medium',
      status: 'active',
      parameter: 'alkalinity',
      value: '60 mg/L',
      threshold: '80 mg/L',
      description: 'Water buffering capacity is insufficient, leading to pH instability.',
      probableCause: 'Soft source water, high biological activity, or inadequate mineral content.',
      organicSolution: 'Add crushed coral or limestone to filter, use coral sand substrate.',
      inorganicSolution: 'Add alkalinity buffer, baking soda (carefully measured), commercial alkalinity supplements.',
      timestamp: '2024-01-15T08:15:00Z',
      location: 'Breeding Tanks',
      duration: '6 hours',
      trend: 'stable'
    },
    {
      id: 9,
      title: 'Equipment Failure - Aerator',
      severity: 'high',
      status: 'active',
      parameter: 'equipment',
      value: 'Offline',
      threshold: 'Online',
      description: 'Primary aeration system in section A has stopped functioning.',
      probableCause: 'Power outage, pump failure, or air line blockage.',
      organicSolution: 'Increase surface agitation with backup pumps, add more plants for oxygen production.',
      inorganicSolution: 'Activate backup aerator, check circuit breakers, clean air stones and lines.',
      timestamp: '2024-01-15T15:05:00Z',
      location: 'Section A',
      duration: '20 minutes',
      trend: 'stable'
    },
    {
      id: 10,
      title: 'Feeding System Overload',
      severity: 'medium',
      status: 'resolved',
      parameter: 'equipment',
      value: 'Error',
      threshold: 'Normal',
      description: 'Auto-feeder dispensed excess feed due to sensor malfunction.',
      probableCause: 'Sensor calibration error, mechanical jam, or programming issue.',
      organicSolution: 'Monitor fish behavior, skip next feeding, increase water flow to disperse uneaten food.',
      inorganicSolution: 'Reset feeder system, clean sensors, recalibrate dispensing mechanism.',
      timestamp: '2024-01-14T18:30:00Z',
      location: 'Growth Tanks',
      duration: '5 minutes',
      trend: 'resolved'
    },
    {
      id: 11,
      title: 'Water Level Low',
      severity: 'medium',
      status: 'active',
      parameter: 'waterLevel',
      value: '75%',
      threshold: '85%',
      description: 'Water level has dropped below optimal operating range.',
      probableCause: 'Evaporation, leak in system, or auto-topoff failure.',
      organicSolution: 'Check all connections visually, monitor evaporation rate.',
      inorganicSolution: 'Activate manual fill, check float valves, inspect for leaks in piping.',
      timestamp: '2024-01-15T07:45:00Z',
      location: 'Main Reservoir',
      duration: '8 hours',
      trend: 'stable'
    },
    {
      id: 12,
      title: 'High Stocking Density Alert',
      severity: 'low',
      status: 'active',
      parameter: 'stocking',
      value: '95%',
      threshold: '85%',
      description: 'Stocking density approaching maximum capacity for current system.',
      probableCause: 'Rapid growth, inadequate harvest planning, or system under-sizing.',
      organicSolution: 'Plan immediate harvest, consider dividing stock, optimize feeding schedule.',
      inorganicSolution: 'Increase filtration capacity, enhance aeration, monitor water parameters closely.',
      timestamp: '2024-01-15T16:20:00Z',
      location: 'Production Tanks',
      duration: '2 days',
      trend: 'increasing'
    },
    {
      id: 13,
      title: 'Bacterial Bloom',
      severity: 'low',
      status: 'resolved',
      parameter: 'waterQuality',
      value: 'Cloudy',
      threshold: 'Clear',
      description: 'Water appears milky due to bacterial population explosion.',
      probableCause: 'Excess nutrients, new system cycling, or organic matter accumulation.',
      organicSolution: 'Reduce feeding, increase water changes, add established filter media.',
      inorganicSolution: 'UV sterilization, water clarifiers, maintain filter operation.',
      timestamp: '2024-01-13T14:15:00Z',
      location: 'Nursery Tanks',
      duration: '12 hours',
      trend: 'resolved'
    },
    {
      id: 14,
      title: 'CO2 Level High',
      severity: 'medium',
      status: 'active',
      parameter: 'co2',
      value: '35 PPM',
      threshold: '30 PPM',
      description: 'Carbon dioxide levels elevated, potentially affecting fish respiration.',
      probableCause: 'Poor gas exchange, high biological load, or inadequate surface agitation.',
      organicSolution: 'Increase surface movement, add more plants, reduce stocking temporarily.',
      inorganicSolution: 'Increase aeration, water change, check CO2 injection system if used.',
      timestamp: '2024-01-15T13:50:00Z',
      location: 'Planted Tanks',
      duration: '1 hour',
      trend: 'stable'
    },
    {
      id: 15,
      title: 'Filter Pressure High',
      severity: 'medium',
      status: 'active',
      parameter: 'equipment',
      value: '28 PSI',
      threshold: '25 PSI',
      description: 'Filter system showing increased pressure, indicating potential clogging.',
      probableCause: 'Biological overload, mechanical clogging, or pump issues.',
      organicSolution: 'Clean pre-filters, check for debris, monitor flow rate.',
      inorganicSolution: 'Backwash filters, check pump performance, replace filter media if needed.',
      timestamp: '2024-01-15T10:10:00Z',
      location: 'Main Filtration',
      duration: '3 hours',
      trend: 'increasing'
    }
  ];

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-red-500';
      case 'resolved': return 'text-green-500';
      default: return 'text-gray-500';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active': return <AlertCircle className="w-4 h-4" />;
      case 'resolved': return <CheckCircle className="w-4 h-4" />;
      default: return <Info className="w-4 h-4" />;
    }
  };

  const getParameterIcon = (parameter) => {
    switch (parameter) {
      case 'temperature': return <Thermometer className="w-4 h-4" />;
      case 'dissolvedOxygen': return <Droplets className="w-4 h-4" />;
      case 'pH': return <Gauge className="w-4 h-4" />;
      case 'ammonia': return <AlertTriangle className="w-4 h-4" />;
      default: return <Zap className="w-4 h-4" />;
    }
  };

  const formatDateTime = (timestamp) => {
    const date = new Date(timestamp);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString(),
      relative: getRelativeTime(timestamp)
    };
  };

  const getRelativeTime = (timestamp) => {
    const now = new Date();
    const alertTime = new Date(timestamp);
    const diffInMinutes = Math.floor((now - alertTime) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} min ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} hours ago`;
    return `${Math.floor(diffInMinutes / 1440)} days ago`;
  };

  const filteredAlerts = alerts.filter(alert => {
    const matchesSearch = alert.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         alert.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || alert.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const toggleExpand = (alertId) => {
    setExpandedAlert(expandedAlert === alertId ? null : alertId);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Alerts & Logs</h2>
          <p className="text-gray-600">Monitor and manage system alerts and historical logs</p>
        </div>
        <div className="text-sm text-gray-500">
          {filteredAlerts.length} of {alerts.length} alerts
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search alerts..."
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none"
            >
              <option value="all">All Status</option>
              <option value="active">Active Alerts</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          {/* Severity Filter */}
          <div className="relative">
            <AlertTriangle className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <select
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none"
            >
              <option value="all">All Severity</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Alerts List */}
      <div className="space-y-4">
        {filteredAlerts.map((alert) => {
          const datetime = formatDateTime(alert.timestamp);
          const isExpanded = expandedAlert === alert.id;
          
          return (
            <div
              key={alert.id}
              className={`bg-white rounded-lg shadow border transition-all duration-300 ${
                isExpanded ? 'ring-2 ring-blue-500' : 'hover:shadow-md'
              }`}
            >
              {/* Alert Header */}
              <div
                className="p-4 cursor-pointer"
                onClick={() => toggleExpand(alert.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3 flex-1">
                    <div className={`p-2 rounded-lg border ${getSeverityColor(alert.severity)}`}>
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="font-semibold text-gray-800 truncate">{alert.title}</h3>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(alert.severity)}`}>
                          {alert.severity.toUpperCase()}
                        </span>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span className="flex items-center space-x-1">
                          {getParameterIcon(alert.parameter)}
                          <span>{alert.parameter}</span>
                        </span>
                        <span>Current: <strong>{alert.value}</strong></span>
                        <span>Threshold: {alert.threshold}</span>
                        <span className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>{datetime.relative}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className={`flex items-center space-x-1 ${getStatusColor(alert.status)}`}>
                      {getStatusIcon(alert.status)}
                      <span className="text-sm font-medium capitalize">{alert.status}</span>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 text-gray-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                </div>
              </div>

              {/* Expanded Details */}
              {isExpanded && (
                <div className="px-4 pb-4 border-t border-gray-200">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
                    {/* Left Column */}
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-semibold text-gray-800 mb-2 flex items-center">
                          <Info className="w-4 h-4 mr-2" />
                          Description
                        </h4>
                        <p className="text-gray-700 text-sm">{alert.description}</p>
                      </div>

                      <div>
                        <h4 className="font-semibold text-gray-800 mb-2">Probable Cause</h4>
                        <p className="text-gray-700 text-sm">{alert.probableCause}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium text-gray-600">Location:</span>
                          <p className="text-gray-800">{alert.location}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">Duration:</span>
                          <p className="text-gray-800">{alert.duration}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">Trend:</span>
                          <p className="text-gray-800 capitalize">{alert.trend}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">Alert ID:</span>
                          <p className="text-gray-800">#{alert.id}</p>
                        </div>
                      </div>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-semibold text-gray-800 mb-2">Organic Solution</h4>
                        <p className="text-gray-700 text-sm">{alert.organicSolution}</p>
                      </div>

                      <div>
                        <h4 className="font-semibold text-gray-800 mb-2">Inorganic Solution</h4>
                        <p className="text-gray-700 text-sm">{alert.inorganicSolution}</p>
                      </div>

                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center space-x-2 mb-2">
                          <Calendar className="w-4 h-4 text-gray-600" />
                          <span className="font-medium text-gray-800">Timeline</span>
                        </div>
                        <div className="text-sm text-gray-700 space-y-1">
                          <div>Detected: {datetime.date} at {datetime.time}</div>
                          <div>Duration: {alert.duration}</div>
                          <div>Status: <span className={`font-medium capitalize ${getStatusColor(alert.status)}`}>{alert.status}</span></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-gray-200">
                    <button className="px-4 py-2 text-sm border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                      Mark as Resolved
                    </button>
                    <button className="px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
                      Take Action
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filteredAlerts.length === 0 && (
        <div className="text-center py-12">
          <AlertTriangle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-800 mb-2">No alerts found</h3>
          <p className="text-gray-500">Try adjusting your search or filter criteria</p>
        </div>
      )}
    </div>
  );
};

export default AlertAndLogs;