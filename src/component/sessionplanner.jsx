import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  DollarSign, 
  Scale, 
  Fish, 
  Plus, 
  Trash2, 
  TrendingUp, 
  BarChart3,
  Calculator,
  Save,
  Download
} from 'lucide-react';

const SessionPlanner = () => {
  const [sessions, setSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [showSessionForm, setShowSessionForm] = useState(false);
  const [expenditures, setExpenditures] = useState([]);
  const [showExpenditureForm, setShowExpenditureForm] = useState(false);

  // Session form state
  const [sessionForm, setSessionForm] = useState({
    name: '',
    fishType: 'Tilapia',
    startDate: new Date().toISOString().split('T')[0],
    duration: 6, // months
    initialWeight: 100, // grams
    initialFishCount: 1000,
    sellingPrice: 450, // BDT per kg
    growthRateType: 'auto', // 'auto' or 'manual'
    monthlyGrowthRate: 1.8 // kg per month (only used if manual)
  });

  // Expenditure form state
  const [expenditureForm, setExpenditureForm] = useState({
    category: 'feed',
    description: '',
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    recurring: false
  });

  // Available fish types with growth characteristics
  const fishTypes = [
    { value: 'Tilapia', label: 'Tilapia', autoGrowthRate: 1.8, feedConversion: 1.5 },
    { value: 'Catfish', label: 'Catfish', autoGrowthRate: 1.5, feedConversion: 1.8 },
    { value: 'Salmon', label: 'Salmon', autoGrowthRate: 2.2, feedConversion: 1.2 },
    { value: 'Carp', label: 'Carp', autoGrowthRate: 1.6, feedConversion: 2.0 },
    { value: 'Shrimp', label: 'Shrimp', autoGrowthRate: 1.9, feedConversion: 1.6 }
  ];

  // Expenditure categories
  const expenditureCategories = [
    { value: 'feed', label: 'Fish Feed', color: 'bg-green-100 text-green-700' },
    { value: 'fingerlings', label: 'Baby Fish', color: 'bg-blue-100 text-blue-700' },
    { value: 'fertilizer', label: 'Fertilizer', color: 'bg-yellow-100 text-yellow-700' },
    { value: 'maintenance', label: 'Maintenance', color: 'bg-gray-100 text-gray-700' },
    { value: 'labor', label: 'Labor Cost', color: 'bg-purple-100 text-purple-700' },
    { value: 'electricity', label: 'Electricity', color: 'bg-orange-100 text-orange-700' },
    { value: 'water', label: 'Water Treatment', color: 'bg-cyan-100 text-cyan-700' },
    { value: 'other', label: 'Other', color: 'bg-red-100 text-red-700' }
  ];

  // Calculate session projections
  const calculateProjections = (session) => {
    const fishType = fishTypes.find(fish => fish.value === session.fishType);
    
    // Determine which growth rate to use
    let monthlyGrowth;
    if (session.growthRateType === 'auto') {
      monthlyGrowth = fishType.autoGrowthRate; // kg per month
    } else {
      monthlyGrowth = session.monthlyGrowthRate; // kg per month
    }
    
    // Calculate final weight
    // Starting weight in kg
    const initialWeightKg = session.initialWeight / 1000;
    // Growth per fish over the duration
    const totalGrowthPerFish = monthlyGrowth * session.duration;
    const finalIndividualWeight = (initialWeightKg + totalGrowthPerFish) * 1000; // convert back to grams
    const totalFinalWeight = (finalIndividualWeight / 1000) * session.initialFishCount; // in kg
    
    // Calculate revenue
    const totalRevenue = totalFinalWeight * session.sellingPrice;
    
    // Calculate feed requirement (simplified)
    const totalFeedRequired = totalFinalWeight * fishType.feedConversion;
    const feedCost = totalFeedRequired * 120; // Assuming 120 BDT per kg feed
    
    return {
      finalIndividualWeight: parseFloat(finalIndividualWeight.toFixed(2)),
      totalFinalWeight: parseFloat(totalFinalWeight.toFixed(2)),
      totalRevenue: parseFloat(totalRevenue.toFixed(2)),
      totalFeedRequired: parseFloat(totalFeedRequired.toFixed(2)),
      estimatedFeedCost: parseFloat(feedCost.toFixed(2)),
      monthlyGrowthUsed: monthlyGrowth
    };
  };

  // Create new session
  const createSession = () => {
    const projections = calculateProjections(sessionForm);
    const newSession = {
      id: Date.now(),
      ...sessionForm,
      ...projections,
      createdAt: new Date().toISOString(),
      status: 'active'
    };
    
    setSessions(prev => [newSession, ...prev]);
    setCurrentSession(newSession);
    setShowSessionForm(false);
    resetSessionForm();
  };

  // Add expenditure
  const addExpenditure = () => {
    const newExpenditure = {
      id: Date.now(),
      sessionId: currentSession?.id,
      ...expenditureForm,
      amount: parseFloat(expenditureForm.amount)
    };
    
    setExpenditures(prev => [newExpenditure, ...prev]);
    setShowExpenditureForm(false);
    resetExpenditureForm();
  };

  // Delete expenditure
  const deleteExpenditure = (id) => {
    setExpenditures(prev => prev.filter(exp => exp.id !== id));
  };

  // Reset forms
  const resetSessionForm = () => {
    setSessionForm({
      name: '',
      fishType: 'Tilapia',
      startDate: new Date().toISOString().split('T')[0],
      duration: 6,
      initialWeight: 100,
      initialFishCount: 1000,
      sellingPrice: 450,
      growthRateType: 'auto',
      monthlyGrowthRate: 1.8
    });
  };

  const resetExpenditureForm = () => {
    setExpenditureForm({
      category: 'feed',
      description: '',
      amount: 0,
      date: new Date().toISOString().split('T')[0],
      recurring: false
    });
  };

  // Calculate financial summary
  const calculateFinancialSummary = () => {
    const sessionExpenditures = expenditures.filter(exp => exp.sessionId === currentSession?.id);
    const totalExpenditure = sessionExpenditures.reduce((sum, exp) => sum + exp.amount, 0);
    const totalRevenue = currentSession?.totalRevenue || 0;
    const estimatedProfit = totalRevenue - totalExpenditure;
    const profitMargin = totalRevenue > 0 ? (estimatedProfit / totalRevenue) * 100 : 0;

    return {
      totalExpenditure,
      totalRevenue,
      estimatedProfit,
      profitMargin: parseFloat(profitMargin.toFixed(2))
    };
  };

  const financialSummary = calculateFinancialSummary();

  // Format currency in BDT
  const formatCurrency = (amount) => {
    return '৳' + new Intl.NumberFormat('en-BD', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  // Get category color
  const getCategoryColor = (category) => {
    const cat = expenditureCategories.find(c => c.value === category);
    return cat ? cat.color : 'bg-gray-100 text-gray-700';
  };

  // Get category label
  const getCategoryLabel = (category) => {
    const cat = expenditureCategories.find(c => c.value === category);
    return cat ? cat.label : category;
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Session Planner</h2>
          <p className="text-gray-600">Plan and track your aquaculture sessions</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
            <Download className="w-4 h-4" />
            Export
          </button>
          <button
            onClick={() => setShowSessionForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Session
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Sessions List */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Active Sessions
            </h3>
            
            <div className="space-y-3">
              {sessions.map(session => (
                <div
                  key={session.id}
                  onClick={() => setCurrentSession(session)}
                  className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                    currentSession?.id === session.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-semibold text-gray-800">{session.name || `Session ${session.id}`}</h4>
                    <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                      Active
                    </span>
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <div className="flex justify-between">
                      <span>Fish Type:</span>
                      <span className="font-medium">{session.fishType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Duration:</span>
                      <span className="font-medium">{session.duration} months</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Est. Revenue:</span>
                      <span className="font-medium text-green-600">
                        {formatCurrency(session.totalRevenue)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              
              {sessions.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                  <p>No sessions created yet</p>
                  <button
                    onClick={() => setShowSessionForm(true)}
                    className="mt-2 text-blue-500 hover:text-blue-600"
                  >
                    Create your first session
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Session Details & Expenditures */}
        <div className="lg:col-span-2 space-y-6">
          {currentSession ? (
            <>
              {/* Session Overview */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">{currentSession.name}</h3>
                    <p className="text-gray-600">{currentSession.fishType} • Started {currentSession.startDate}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Growth: {currentSession.growthRateType === 'auto' ? 'Auto' : 'Manual'} 
                      ({currentSession.monthlyGrowthUsed} kg/month)
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-600">
                      {formatCurrency(financialSummary.estimatedProfit)}
                    </p>
                    <p className="text-sm text-gray-500">Estimated Profit</p>
                  </div>
                </div>

                {/* Projection Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-gray-50 rounded-lg p-4 text-center">
                    <Scale className="w-6 h-6 text-blue-500 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-gray-800">{currentSession.totalFinalWeight} kg</div>
                    <div className="text-sm text-gray-500">Final Weight</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4 text-center">
                    <DollarSign className="w-6 h-6 text-green-500 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-gray-800">{formatCurrency(currentSession.totalRevenue)}</div>
                    <div className="text-sm text-gray-500">Est. Revenue</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4 text-center">
                    <TrendingUp className="w-6 h-6 text-purple-500 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-gray-800">{financialSummary.profitMargin}%</div>
                    <div className="text-sm text-gray-500">Profit Margin</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4 text-center">
                    <BarChart3 className="w-6 h-6 text-orange-500 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-gray-800">{currentSession.duration}</div>
                    <div className="text-sm text-gray-500">Months Duration</div>
                  </div>
                </div>

                {/* Growth Projection */}
                <div className="border-t pt-4">
                  <h4 className="font-semibold text-gray-800 mb-3">Growth Projection</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Initial Individual Weight:</span>
                      <span className="font-medium ml-2">{currentSession.initialWeight} g</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Final Individual Weight:</span>
                      <span className="font-medium ml-2">{currentSession.finalIndividualWeight} g</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Fish Count:</span>
                      <span className="font-medium ml-2">{currentSession.initialFishCount.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Selling Price:</span>
                      <span className="font-medium ml-2">{formatCurrency(currentSession.sellingPrice)}/kg</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Expenditures Section */}
              <div className="bg-white rounded-lg shadow">
                <div className="flex justify-between items-center p-6 border-b">
                  <h3 className="text-lg font-semibold text-gray-800">Expenditures</h3>
                  <button
                    onClick={() => setShowExpenditureForm(true)}
                    className="flex items-center gap-2 px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Add Expense
                  </button>
                </div>

                <div className="p-6">
                  {/* Financial Summary */}
                  <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-600">
                        {formatCurrency(financialSummary.totalExpenditure)}
                      </div>
                      <div className="text-sm text-gray-500">Total Expenditure</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {formatCurrency(financialSummary.totalRevenue)}
                      </div>
                      <div className="text-sm text-gray-500">Estimated Revenue</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {formatCurrency(financialSummary.estimatedProfit)}
                      </div>
                      <div className="text-sm text-gray-500">Estimated Profit</div>
                    </div>
                  </div>

                  {/* Expenditures List */}
                  <div className="space-y-3">
                    {expenditures
                      .filter(exp => exp.sessionId === currentSession.id)
                      .map(expenditure => (
                        <div key={expenditure.id} className="flex justify-between items-center p-3 border border-gray-200 rounded-lg">
                          <div className="flex items-center gap-3">
                            <span className={`px-2 py-1 rounded-full text-xs ${getCategoryColor(expenditure.category)}`}>
                              {getCategoryLabel(expenditure.category)}
                            </span>
                            <div>
                              <p className="font-medium text-gray-800">{expenditure.description}</p>
                              <p className="text-sm text-gray-500">{expenditure.date}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-semibold text-red-600">
                              {formatCurrency(expenditure.amount)}
                            </span>
                            <button
                              onClick={() => deleteExpenditure(expenditure.id)}
                              className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    
                    {expenditures.filter(exp => exp.sessionId === currentSession.id).length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <DollarSign className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                        <p>No expenditures recorded yet</p>
                        <button
                          onClick={() => setShowExpenditureForm(true)}
                          className="mt-2 text-green-500 hover:text-green-600"
                        >
                          Add your first expense
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <Calculator className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-800 mb-2">No Session Selected</h3>
              <p className="text-gray-500 mb-4">Select a session or create a new one to view details</p>
              <button
                onClick={() => setShowSessionForm(true)}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Create New Session
              </button>
            </div>
          )}
        </div>
      </div>

      {/* New Session Modal */}
      {showSessionForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white">
              <h3 className="text-xl font-bold text-gray-800">Create New Session</h3>
              <button
                onClick={() => setShowSessionForm(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Session Name</label>
                  <input
                    type="text"
                    value={sessionForm.name}
                    onChange={(e) => setSessionForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Spring 2024 Tilapia"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fish Type</label>
                  <select
                    value={sessionForm.fishType}
                    onChange={(e) => setSessionForm(prev => ({ ...prev, fishType: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    {fishTypes.map(fish => (
                      <option key={fish.value} value={fish.value}>{fish.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={sessionForm.startDate}
                    onChange={(e) => setSessionForm(prev => ({ ...prev, startDate: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Duration (months)</label>
                  <input
                    type="number"
                    value={sessionForm.duration}
                    onChange={(e) => setSessionForm(prev => ({ ...prev, duration: parseInt(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Initial Fish Count</label>
                  <input
                    type="number"
                    value={sessionForm.initialFishCount}
                    onChange={(e) => setSessionForm(prev => ({ ...prev, initialFishCount: parseInt(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Initial Weight per Fish (g)</label>
                  <input
                    type="number"
                    value={sessionForm.initialWeight}
                    onChange={(e) => setSessionForm(prev => ({ ...prev, initialWeight: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Growth Rate Section */}
              <div className="border border-blue-200 rounded-lg p-4 bg-blue-50">
                <label className="block text-sm font-medium text-gray-700 mb-2">Growth Rate Type</label>
                <div className="flex gap-4 mb-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="growthRateType"
                      value="auto"
                      checked={sessionForm.growthRateType === 'auto'}
                      onChange={(e) => setSessionForm(prev => ({ ...prev, growthRateType: e.target.value }))}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="text-sm font-medium">Auto (AI Estimated)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="growthRateType"
                      value="manual"
                      checked={sessionForm.growthRateType === 'manual'}
                      onChange={(e) => setSessionForm(prev => ({ ...prev, growthRateType: e.target.value }))}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="text-sm font-medium">Manual</span>
                  </label>
                </div>
                
                {sessionForm.growthRateType === 'manual' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Monthly Growth Rate (kg/month per fish)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={sessionForm.monthlyGrowthRate}
                      onChange={(e) => setSessionForm(prev => ({ ...prev, monthlyGrowthRate: parseFloat(e.target.value) || 0 }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="e.g., 1.8"
                    />
                  </div>
                )}
                
                {sessionForm.growthRateType === 'auto' && (
                  <div className="text-sm text-blue-700">
                    AI will estimate growth rate based on fish type and conditions.
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Selling Price per kg (৳)</label>
                <input
                  type="number"
                  step="0.01"
                  value={sessionForm.sellingPrice}
                  onChange={(e) => setSessionForm(prev => ({ ...prev, sellingPrice: parseFloat(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., 450"
                />
              </div>

              {/* Projection Preview */}
              {sessionForm.initialWeight > 0 && sessionForm.initialFishCount > 0 && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h4 className="font-semibold text-green-800 mb-2">Projection Preview</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>Final Individual Weight: <strong>{calculateProjections(sessionForm).finalIndividualWeight} g</strong></div>
                    <div>Total Final Weight: <strong>{calculateProjections(sessionForm).totalFinalWeight} kg</strong></div>
                    <div>Estimated Revenue: <strong>{formatCurrency(calculateProjections(sessionForm).totalRevenue)}</strong></div>
                    <div>Estimated Feed Cost: <strong>{formatCurrency(calculateProjections(sessionForm).estimatedFeedCost)}</strong></div>
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex justify-end gap-3 p-6 border-t">
              <button
                onClick={() => setShowSessionForm(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={createSession}
                disabled={!sessionForm.name}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                Create Session
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Expenditure Modal */}
      {showExpenditureForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="flex justify-between items-center p-6 border-b">
              <h3 className="text-xl font-bold text-gray-800">Add Expenditure</h3>
              <button
                onClick={() => setShowExpenditureForm(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={expenditureForm.category}
                  onChange={(e) => setExpenditureForm(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {expenditureCategories.map(cat => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <input
                  type="text"
                  value={expenditureForm.description}
                  onChange={(e) => setExpenditureForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Premium fish feed purchase"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount (৳)</label>
                <input
                  type="number"
                  step="0.01"
                  value={expenditureForm.amount}
                  onChange={(e) => setExpenditureForm(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., 5000"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  value={expenditureForm.date}
                  onChange={(e) => setExpenditureForm(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            
            <div className="flex justify-end gap-3 p-6 border-t">
              <button
                onClick={() => setShowExpenditureForm(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={addExpenditure}
                disabled={!expenditureForm.description || expenditureForm.amount <= 0}
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                Add Expense
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SessionPlanner;