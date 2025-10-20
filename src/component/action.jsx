import React, { useState, useEffect } from 'react';
import { Play, Pause, Settings, Plus, Trash2, AlertTriangle } from 'lucide-react';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js';
import { getDatabase, ref, onValue, set, remove, push } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js';

const firebaseConfig = {
  apiKey: "AIzaSyBS1fQp_IiKYathcRfU0ta4CxuIiyjYTYU",
  authDomain: "aqua-monitor-sani.firebaseapp.com",
  databaseURL: "https://aqua-monitor-sani-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "aqua-monitor-sani",
  storageBucket: "aqua-monitor-sani.firebasestorage.app",
  messagingSenderId: "593544808741",
  appId: "1:593544808741:web:65f34ee7a39ea749a472cc"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

const Actions = () => {
  const [automatedActions, setAutomatedActions] = useState([]);
  const [showNewAction, setShowNewAction] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newAction, setNewAction] = useState({
    name: '',
    description: '',
    conditions: [{ parameter: 'pH', operator: '<', value: '', action: 'START_PUMP' }]
  });

  const availableParameters = [
    { value: 'pH', label: 'pH Level', unit: '' },
    { value: 'dissolvedOxygen', label: 'Dissolved Oxygen', unit: '%' },
    { value: 'temperature', label: 'Temperature', unit: '°C' },
    { value: 'TDS', label: 'TDS', unit: 'ppm' },
    { value: 'turbidity', label: 'Turbidity', unit: 'NTU' },
    { value: 'ammonia', label: 'Ammonia', unit: 'ppm' }
  ];

  const availableOperators = [
    { value: '<', label: 'Less Than' },
    { value: '>', label: 'Greater Than' },
    { value: '<=', label: 'Less Than or Equal' },
    { value: '>=', label: 'Greater Than or Equal' },
    { value: '==', label: 'Equal To' }
  ];

  const availableActions = [
    { value: 'START_PUMP', label: 'Start Water Pump' },
    { value: 'STOP_PUMP', label: 'Stop Water Pump' },
    { value: 'START_AERATOR', label: 'Start Aerator' },
    { value: 'STOP_AERATOR', label: 'Stop Aerator' },
    { value: 'START_FEEDER', label: 'Start Auto Feeder' },
    { value: 'STOP_FEEDER', label: 'Stop Auto Feeder' },
    { value: 'START_HEATER', label: 'Start Water Heater' },
    { value: 'STOP_HEATER', label: 'Stop Water Heater' },
    { value: 'SEND_ALERT', label: 'Send Alert' }
  ];

  // Load actions from Firebase on mount
  useEffect(() => {
    const actionsRef = ref(database, 'automatedActions');
    const unsubscribe = onValue(actionsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const actionsArray = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        }));
        setAutomatedActions(actionsArray);
      } else {
        setAutomatedActions([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const toggleAction = async (id) => {
    const action = automatedActions.find(a => a.id === id);
    if (action) {
      const actionRef = ref(database, `automatedActions/${id}`);
      await set(actionRef, {
        ...action,
        enabled: !action.enabled
      });
    }
  };

  const deleteAction = async (id) => {
    const actionRef = ref(database, `automatedActions/${id}`);
    await remove(actionRef);
  };

  const addCondition = () => {
    setNewAction(prev => ({
      ...prev,
      conditions: [
        ...prev.conditions,
        { parameter: 'pH', operator: '<', value: '', action: 'START_PUMP' }
      ]
    }));
  };

  const removeCondition = (index) => {
    if (newAction.conditions.length > 1) {
      setNewAction(prev => ({
        ...prev,
        conditions: prev.conditions.filter((_, i) => i !== index)
      }));
    }
  };

  const updateCondition = (index, field, value) => {
    setNewAction(prev => ({
      ...prev,
      conditions: prev.conditions.map((condition, i) =>
        i === index ? { ...condition, [field]: value } : condition
      )
    }));
  };

  const createNewAction = async () => {
    if (newAction.name && newAction.conditions.every(cond => cond.value !== '')) {
      const actionsRef = ref(database, 'automatedActions');
      const newActionRef = push(actionsRef);
      
      await set(newActionRef, {
        name: newAction.name,
        description: newAction.description,
        enabled: true,
        conditions: newAction.conditions,
        createdAt: Date.now()
      });

      setNewAction({
        name: '',
        description: '',
        conditions: [{ parameter: 'pH', operator: '<', value: '', action: 'START_PUMP' }]
      });
      setShowNewAction(false);
    }
  };

  const getParameterUnit = (parameter) => {
    const param = availableParameters.find(p => p.value === parameter);
    return param ? param.unit : '';
  };

  const getActionLabel = (actionValue) => {
    const action = availableActions.find(a => a.value === actionValue);
    return action ? action.label : actionValue;
  };

  const getOperatorSymbol = (operator) => {
    const op = availableOperators.find(o => o.value === operator);
    return op ? op.label : operator;
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center h-64">
        <div className="text-gray-500">Loading actions...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Automated Actions</h2>
        <button
          onClick={() => setShowNewAction(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Action
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Actions List */}
        <div className="space-y-4">
          {automatedActions.length === 0 ? (
            <div className="bg-white rounded-lg shadow border border-gray-200 p-8 text-center">
              <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600">No automated actions yet</p>
              <p className="text-sm text-gray-500 mt-1">Create your first action to get started</p>
            </div>
          ) : (
            automatedActions.map((action) => (
              <div key={action.id} className="bg-white rounded-lg shadow border border-gray-200">
                <div className="p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-800 text-lg">{action.name}</h3>
                      <p className="text-gray-600 text-sm">{action.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleAction(action.id)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          action.enabled ? 'bg-green-500' : 'bg-gray-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            action.enabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                      <button
                        onClick={() => deleteAction(action.id)}
                        className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {action.conditions.map((condition, index) => (
                      <div key={index} className="flex items-center gap-2 text-sm bg-gray-50 p-2 rounded">
                        <span className="font-medium text-gray-700">
                          {availableParameters.find(p => p.value === condition.parameter)?.label}
                        </span>
                        <span className="text-gray-600">{getOperatorSymbol(condition.operator)}</span>
                        <span className="font-semibold text-blue-600">
                          {condition.value}{getParameterUnit(condition.parameter)}
                        </span>
                        <span className="text-gray-400">→</span>
                        <span className="font-medium text-green-600">
                          {getActionLabel(condition.action)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 mt-3 text-xs">
                    {action.enabled ? (
                      <span className="flex items-center gap-1 text-green-600">
                        <Play className="w-3 h-3" />
                        Active
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-gray-500">
                        <Pause className="w-3 h-3" />
                        Paused
                      </span>
                    )}
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-500">
                      {action.conditions.length} condition{action.conditions.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* New Action Form / Info Panel */}
        <div className="space-y-6">
          {showNewAction ? (
            <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Create New Action</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Action Name
                  </label>
                  <input
                    type="text"
                    value={newAction.name}
                    onChange={(e) => setNewAction(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., pH Correction System"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={newAction.description}
                    onChange={(e) => setNewAction(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                    placeholder="Describe what this action does..."
                    rows="2"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-3">
                    <label className="block text-sm font-medium text-gray-700">
                      Conditions
                    </label>
                    <button
                      onClick={addCondition}
                      className="text-sm text-blue-500 hover:text-blue-600 flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" />
                      Add Condition
                    </button>
                  </div>

                  <div className="space-y-3">
                    {newAction.conditions.map((condition, index) => (
                      <div key={index} className="space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={condition.parameter}
                            onChange={(e) => updateCondition(index, 'parameter', e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                          >
                            {availableParameters.map(param => (
                              <option key={param.value} value={param.value}>
                                {param.label}
                              </option>
                            ))}
                          </select>

                          <select
                            value={condition.operator}
                            onChange={(e) => updateCondition(index, 'operator', e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                          >
                            {availableOperators.map(op => (
                              <option key={op.value} value={op.value}>
                                {op.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex gap-2">
                          <input
                            type="number"
                            value={condition.value}
                            onChange={(e) => updateCondition(index, 'value', e.target.value)}
                            className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                            placeholder="Value"
                          />

                          <select
                            value={condition.action}
                            onChange={(e) => updateCondition(index, 'action', e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                          >
                            {availableActions.map(act => (
                              <option key={act.value} value={act.value}>
                                {act.label}
                              </option>
                            ))}
                          </select>

                          {newAction.conditions.length > 1 && (
                            <button
                              onClick={() => removeCondition(index)}
                              className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={createNewAction}
                    disabled={!newAction.name || newAction.conditions.some(cond => !cond.value)}
                    className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                  >
                    Create Action
                  </button>
                  <button
                    onClick={() => setShowNewAction(false)}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
              <div className="flex items-center gap-3 mb-4">
                <Settings className="w-6 h-6 text-blue-500" />
                <h3 className="text-lg font-semibold text-gray-800">About Automated Actions</h3>
              </div>
              
              <div className="space-y-3 text-sm text-gray-600">
                <p>
                  Automated actions allow you to automatically control your aquaculture systems based on sensor readings.
                </p>
                
                <div className="space-y-2">
                  <h4 className="font-medium text-gray-800">Examples:</h4>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Start water pump when pH is below 6.5 or above 8.5</li>
                    <li>Activate aerator when dissolved oxygen drops below 70%</li>
                    <li>Turn on heater when temperature falls below 22°C</li>
                    <li>Send alerts when ammonia levels exceed safe limits</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Actions;