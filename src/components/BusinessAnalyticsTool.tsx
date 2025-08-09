import React, { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ScatterChart, Scatter } from 'recharts';
import { Upload, Download, TrendingUp, Database, BarChart3, PieChart as PieChartIcon, Activity, Book, Code, PlayCircle, CheckCircle, AlertCircle, FileText, Trash2, Users, DollarSign, Target, Clock, Eye, MousePointer, ShoppingCart, RefreshCw, Globe, Smartphone, Monitor, Tablet, ArrowUp, ArrowDown, Calendar, Filter, Settings, Zap, TrendingDown, Package, CreditCard, UserCheck, Search, Send, ChevronRight } from 'lucide-react';
import Papa from 'papaparse';
import _ from 'lodash';

interface BusinessMetric {
  value: number;
  change: number;
  sparkline: number[];
}

interface BusinessMetrics {
  users: BusinessMetric;
  sessions: BusinessMetric;
  bounceRate: BusinessMetric;
  avgDuration: BusinessMetric;
  conversionRate: BusinessMetric;
  revenue: BusinessMetric;
  transactions: BusinessMetric;
  avgOrderValue: BusinessMetric;
}

interface TrafficSource {
  source: string;
  users: number;
  conversion: number;
  revenue: number;
}

interface TimeSeriesData {
  date: string;
  users: number;
  sessions: number;
  revenue: number;
  conversions: number;
}

interface DeviceData {
  device: string;
  percentage: number;
  sessions: number;
}

interface PagePerformance {
  page: string;
  views: number;
  avgTime: number;
  bounceRate: number;
  exitRate: number;
}

interface FunnelData {
  stage: string;
  users: number;
  percentage: number;
}

const BusinessAnalyticsTool = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [data, setData] = useState([]);
  const [columns, setColumns] = useState([]);
  const [dateRange, setDateRange] = useState('last7days');
  const [compareMode, setCompareMode] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState('users');
  const [currentLesson, setCurrentLesson] = useState(0);
  const [completedLessons, setCompletedLessons] = useState<number[]>([]);
  const [realTimeUsers, setRealTimeUsers] = useState(42);
  const [selectedSegment, setSelectedSegment] = useState('all');
  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState('demo');
  const [connectedSources, setConnectedSources] = useState([]);
  const [showDataSourceModal, setShowDataSourceModal] = useState(false);

  // Connection states
  const [connectingSource, setConnectingSource] = useState(null);
  const [connectionError, setConnectionError] = useState(null);
  const [showConnectionForm, setShowConnectionForm] = useState(null);
  const [connectionCredentials, setConnectionCredentials] = useState({});

  // State for API data
  const [businessMetrics, setBusinessMetrics] = useState<BusinessMetrics | null>(null);
  const [trafficSourceData, setTrafficSourceData] = useState<TrafficSource[]>([]);
  const [timeSeriesData, setTimeSeriesData] = useState<TimeSeriesData[]>([]);
  const [deviceData, setDeviceData] = useState<DeviceData[]>([]);
  const [pagePerformance, setPagePerformance] = useState<PagePerformance[]>([]);
  const [funnelData, setFunnelData] = useState<FunnelData[]>([]);

  // Available data sources
  const availableDataSources = [
    { 
      id: 'demo', 
      name: 'Demo Data', 
      description: 'Sample analytics data for demonstration',
      status: 'connected',
      icon: 'Database',
      lastSync: '2 minutes ago',
      requiresAuth: false
    },
    { 
      id: 'google-analytics', 
      name: 'Google Analytics', 
      description: 'Connect your GA4 property',
      status: 'disconnected',
      icon: 'Globe',
      lastSync: 'Never',
      requiresAuth: true,
      authType: 'oauth',
      fields: [
        { name: 'propertyId', label: 'GA4 Property ID', type: 'text', placeholder: 'e.g., 123456789' },
        { name: 'viewId', label: 'View ID (Optional)', type: 'text', placeholder: 'e.g., 987654321' }
      ]
    },
    { 
      id: 'mixpanel', 
      name: 'Mixpanel', 
      description: 'Product analytics and user behavior',
      status: 'disconnected',
      icon: 'Activity',
      lastSync: 'Never',
      requiresAuth: true,
      authType: 'token',
      fields: [
        { name: 'projectId', label: 'Project ID', type: 'text', placeholder: 'Your Mixpanel Project ID' },
        { name: 'apiSecret', label: 'API Secret', type: 'password', placeholder: 'Your API Secret Key' }
      ]
    },
    { 
      id: 'amplitude', 
      name: 'Amplitude', 
      description: 'Digital analytics platform',
      status: 'disconnected',
      icon: 'TrendingUp',
      lastSync: 'Never',
      requiresAuth: true,
      authType: 'token',
      fields: [
        { name: 'apiKey', label: 'API Key', type: 'password', placeholder: 'Your Amplitude API Key' },
        { name: 'secretKey', label: 'Secret Key', type: 'password', placeholder: 'Your Secret Key' }
      ]
    },
    { 
      id: 'custom-api', 
      name: 'Custom API', 
      description: 'Connect your own analytics API',
      status: 'disconnected',
      icon: 'Code',
      lastSync: 'Never',
      requiresAuth: true,
      authType: 'custom',
      fields: [
        { name: 'endpoint', label: 'API Endpoint', type: 'url', placeholder: 'https://api.yoursite.com/analytics' },
        { name: 'apiKey', label: 'API Key', type: 'password', placeholder: 'Your API Key' },
        { name: 'format', label: 'Data Format', type: 'select', options: ['JSON', 'CSV', 'XML'] }
      ]
    }
  ];

  // Enhanced lessons for business analytics
  const lessons = [
    {
      title: "Understanding Business Metrics",
      content: "Learn the key performance indicators (KPIs) that drive business decisions: users, sessions, conversion rates, and revenue metrics.",
      practice: "Explore the dashboard to see how different metrics relate to each other.",
      concepts: ["Active Users vs New Users", "Session Duration", "Bounce Rate", "Conversion Funnel"]
    },
    {
      title: "Traffic Analysis & Attribution",
      content: "Understand where your users come from and which channels drive the most valuable traffic.",
      practice: "Analyze traffic sources and see which channels have the best conversion rates.",
      concepts: ["Organic vs Paid Traffic", "Direct vs Referral", "UTM Parameters", "Multi-touch Attribution"]
    },
    {
      title: "User Behavior & Engagement",
      content: "Learn how users interact with your business, from first visit to conversion.",
      practice: "Create user segments based on behavior and analyze their patterns.",
      concepts: ["User Flow", "Event Tracking", "Engagement Rate", "Cohort Analysis"]
    },
    {
      title: "Conversion Optimization",
      content: "Master the art of improving conversion rates through data-driven insights.",
      practice: "Identify drop-off points in your conversion funnel and suggest improvements.",
      concepts: ["Funnel Analysis", "A/B Testing", "Goal Tracking", "Micro vs Macro Conversions"]
    },
    {
      title: "Revenue & E-commerce Analytics",
      content: "Deep dive into revenue metrics, customer lifetime value, and purchase behavior.",
      practice: "Calculate key e-commerce metrics and identify opportunities for growth.",
      concepts: ["Average Order Value", "Customer Lifetime Value", "Cart Abandonment", "Product Performance"]
    },
    {
      title: "Reporting & Insights",
      content: "Learn to create actionable reports and communicate insights effectively.",
      practice: "Build a custom dashboard with the metrics that matter most to stakeholders.",
      concepts: ["KPI Dashboards", "Automated Insights", "Data Storytelling", "Executive Reporting"]
    }
  ];

  const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4', '#84cc16'];

  // API Functions
  const fetchBusinessMetrics = async () => {
    try {
      const response = await fetch('/api/business-metrics');
      const data = await response.json();
      setBusinessMetrics(data);
    } catch (error) {
      console.error('Error fetching business metrics:', error);
    }
  };

  const fetchTrafficSources = async () => {
    try {
      const response = await fetch('/api/traffic-sources');
      const data = await response.json();
      setTrafficSourceData(data);
    } catch (error) {
      console.error('Error fetching traffic sources:', error);
    }
  };

  const fetchTimeSeriesData = async () => {
    try {
      const response = await fetch(`/api/time-series?range=${dateRange}`);
      const data = await response.json();
      setTimeSeriesData(data);
    } catch (error) {
      console.error('Error fetching time series data:', error);
    }
  };

  const fetchDeviceData = async () => {
    try {
      const response = await fetch('/api/device-data');
      const data = await response.json();
      setDeviceData(data);
    } catch (error) {
      console.error('Error fetching device data:', error);
    }
  };

  const fetchPagePerformance = async () => {
    try {
      const response = await fetch('/api/page-performance');
      const data = await response.json();
      setPagePerformance(data);
    } catch (error) {
      console.error('Error fetching page performance:', error);
    }
  };

  const fetchFunnelData = async () => {
    try {
      const response = await fetch('/api/funnel-data');
      const data = await response.json();
      setFunnelData(data);
    } catch (error) {
      console.error('Error fetching funnel data:', error);
    }
  };

  const fetchRealTimeUsers = async () => {
    try {
      const response = await fetch('/api/realtime-users');
      const data = await response.json();
      setRealTimeUsers(data.users);
    } catch (error) {
      console.error('Error fetching real-time users:', error);
    }
  };

  // Load all data
  const loadAllData = async () => {
    setLoading(true);
    try {
      // Add data source parameter to API calls
      await Promise.all([
        fetchBusinessMetrics(dataSource),
        fetchTrafficSources(dataSource),
        fetchTimeSeriesData(dataSource),
        fetchDeviceData(dataSource),
        fetchPagePerformance(dataSource),
        fetchFunnelData(dataSource),
        fetchRealTimeUsers(dataSource)
      ]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load connected data sources
  useEffect(() => {
    const connected = availableDataSources.filter(source => source.status === 'connected');
    setConnectedSources(connected);
  }, []);

  // Load data on component mount and when date range changes
  useEffect(() => {
    loadAllData();
  }, [dateRange, dataSource]);

  // Real-time users updates
  useEffect(() => {
    const interval = setInterval(fetchRealTimeUsers, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

  // Auto-refresh data every 5 minutes
  useEffect(() => {
    const interval = setInterval(loadAllData, 300000); // 5 minutes
    return () => clearInterval(interval);
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      Papa.parse(file, {
        complete: (result) => {
          setData(result.data);
          setColumns(Object.keys(result.data[0] || {}));
          processBusinessData(result.data);
        },
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true
      });
    }
  };

  const processBusinessData = (uploadedData: any[]) => {
    console.log('Processing business data...', uploadedData);
  };

  const exportReport = async () => {
    try {
      const response = await fetch('/api/export-report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          dateRange,
          metrics: selectedMetric,
          compareMode
        })
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `analytics-report-${dateRange}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Error exporting report:', error);
    }
  };

  // Connection functions
  const handleConnectSource = async (sourceId) => {
    const source = availableDataSources.find(s => s.id === sourceId);
    
    if (source.authType === 'oauth') {
      // Handle OAuth flow
      setConnectingSource(sourceId);
      try {
        const response = await fetch(`/api/auth/${sourceId}/oauth-url`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(connectionCredentials[sourceId] || {})
        });
        
        if (response.ok) {
          const { authUrl } = await response.json();
          // Open OAuth popup
          const popup = window.open(authUrl, 'oauth', 'width=600,height=600');
          
          // Listen for OAuth completion
          const checkClosed = setInterval(() => {
            if (popup.closed) {
              clearInterval(checkClosed);
              setConnectingSource(null);
              checkConnectionStatus(sourceId);
            }
          }, 1000);
        } else {
          throw new Error('Failed to initiate OAuth');
        }
      } catch (error) {
        setConnectionError(`Failed to connect to ${source.name}: ${error.message}`);
        setConnectingSource(null);
      }
    } else {
      // Show connection form for token-based auth
      setShowConnectionForm(sourceId);
    }
  };

  const handleSubmitConnection = async (sourceId) => {
    setConnectingSource(sourceId);
    setConnectionError(null);
    
    try {
      const response = await fetch(`/api/connect/${sourceId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(connectionCredentials[sourceId] || {})
      });
      
      const result = await response.json();
      
      if (response.ok) {
        // Update source status
        const sourceIndex = availableDataSources.findIndex(s => s.id === sourceId);
        if (sourceIndex !== -1) {
          availableDataSources[sourceIndex].status = 'connected';
          availableDataSources[sourceIndex].lastSync = 'Just now';
        }
        
        setShowConnectionForm(null);
        setConnectionCredentials(prev => ({ ...prev, [sourceId]: {} }));
        
        // Refresh connected sources
        const connected = availableDataSources.filter(source => source.status === 'connected');
        setConnectedSources(connected);
      } else {
        throw new Error(result.error || 'Connection failed');
      }
    } catch (error) {
      setConnectionError(`Failed to connect: ${error.message}`);
    } finally {
      setConnectingSource(null);
    }
  };

  const checkConnectionStatus = async (sourceId) => {
    try {
      const response = await fetch(`/api/connection-status/${sourceId}`);
      const { connected, lastSync } = await response.json();
      
      const sourceIndex = availableDataSources.findIndex(s => s.id === sourceId);
      if (sourceIndex !== -1) {
        availableDataSources[sourceIndex].status = connected ? 'connected' : 'disconnected';
        availableDataSources[sourceIndex].lastSync = lastSync || 'Never';
      }
    } catch (error) {
      console.error('Failed to check connection status:', error);
    }
  };

  const handleDisconnectSource = async (sourceId) => {
    try {
      await fetch(`/api/disconnect/${sourceId}`, { method: 'POST' });
      
      const sourceIndex = availableDataSources.findIndex(s => s.id === sourceId);
      if (sourceIndex !== -1) {
        availableDataSources[sourceIndex].status = 'disconnected';
        availableDataSources[sourceIndex].lastSync = 'Never';
      }
      
      // If this was the active source, switch to demo
      if (dataSource === sourceId) {
        setDataSource('demo');
      }
      
      // Refresh connected sources
      const connected = availableDataSources.filter(source => source.status === 'connected');
      setConnectedSources(connected);
    } catch (error) {
      setConnectionError(`Failed to disconnect: ${error.message}`);
    }
  };

  const ConnectionForm = ({ source }) => (
    <div className="mt-4 p-4 border rounded-lg bg-gray-50">
      <h4 className="font-medium mb-3">Connect to {source.name}</h4>
      
      {connectionError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center text-red-800 text-sm">
            <AlertCircle className="w-4 h-4 mr-2" />
            {connectionError}
          </div>
        </div>
      )}
      
      <div className="space-y-3">
        {source.fields?.map((field) => (
          <div key={field.name}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {field.label}
            </label>
            {field.type === 'select' ? (
              <select
                value={connectionCredentials[source.id]?.[field.name] || ''}
                onChange={(e) => setConnectionCredentials(prev => ({
                  ...prev,
                  [source.id]: { ...prev[source.id], [field.name]: e.target.value }
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select {field.label}</option>
                {field.options?.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            ) : (
              <input
                type={field.type}
                placeholder={field.placeholder}
                value={connectionCredentials[source.id]?.[field.name] || ''}
                onChange={(e) => setConnectionCredentials(prev => ({
                  ...prev,
                  [source.id]: { ...prev[source.id], [field.name]: e.target.value }
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            )}
          </div>
        ))}
      </div>
      
      <div className="flex justify-end space-x-3 mt-4">
        <button
          onClick={() => {
            setShowConnectionForm(null);
            setConnectionError(null);
          }}
          className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          onClick={() => handleSubmitConnection(source.id)}
          disabled={connectingSource === source.id}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
        >
          {connectingSource === source.id ? (
            <>
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              Connecting...
            </>
          ) : (
            'Connect'
          )}
        </button>
      </div>
    </div>
  );

  const MetricCard = ({ title, value, change, icon: Icon, format = 'number' }: {
    title: string;
    value: number;
    change: number;
    icon: React.ComponentType<any>;
    format?: string;
  }) => {
    const isPositive = change > 0;
    const formatValue = () => {
      switch (format) {
        case 'currency':
          return `$${value.toLocaleString()}`;
        case 'percentage':
          return `${value}%`;
        case 'duration':
          return `${Math.floor(value / 60)}m ${value % 60}s`;
        default:
          return value.toLocaleString();
      }
    };

    return (
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-4">
          <div className="p-2 bg-purple-50 rounded-lg">
            <Icon className="w-5 h-5 text-purple-600" />
          </div>
          <div className={`flex items-center text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {isPositive ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
            <span>{Math.abs(change)}%</span>
          </div>
        </div>
        <div className="text-2xl font-bold text-gray-900">{formatValue()}</div>
        <div className="text-sm text-gray-500 mt-1">{title}</div>
      </div>
    );
  };

  const DataSourceModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Data Sources</h2>
          <button
            onClick={() => setShowDataSourceModal(false)}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>
        
        <div className="space-y-4">
          {availableDataSources.map((source) => {
            const IconComponent = source.icon === 'Database' ? Database :
                               source.icon === 'Globe' ? Globe :
                               source.icon === 'Activity' ? Activity :
                               source.icon === 'TrendingUp' ? TrendingUp :
                               Code;
            
            return (
              <div key={source.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-gray-100 rounded-lg">
                      <IconComponent className="w-5 h-5 text-gray-600" />
                    </div>
                    <div>
                      <h3 className="font-medium">{source.name}</h3>
                      <p className="text-sm text-gray-500">{source.description}</p>
                      <p className="text-xs text-gray-400">Last sync: {source.lastSync}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className={`px-2 py-1 rounded-full text-xs ${
                      source.status === 'connected' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-600'
                    }`}>
                      {source.status}
                    </div>
                    {source.status === 'connected' ? (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setDataSource(source.id)}
                          className={`px-3 py-1 rounded text-sm ${
                            dataSource === source.id
                              ? 'bg-purple-600 text-white'
                              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                          }`}
                        >
                          {dataSource === source.id ? 'Active' : 'Select'}
                        </button>
                        {source.id !== 'demo' && (
                          <button
                            onClick={() => handleDisconnectSource(source.id)}
                            className="px-3 py-1 text-red-600 border border-red-300 rounded text-sm hover:bg-red-50"
                          >
                            Disconnect
                          </button>
                        )}
                      </div>
                    ) : (
                      <button
                        onClick={() => handleConnectSource(source.id)}
                        disabled={connectingSource === source.id}
                        className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 disabled:opacity-50 flex items-center"
                      >
                        {connectingSource === source.id ? (
                          <>
                            <RefreshCw className="w-3 h-3 mr-1 animate-spin" />
                            Connecting...
                          </>
                        ) : (
                          'Connect'
                        )}
                      </button>
                    )}
                  </div>
                </div>
                {showConnectionForm === source.id && (
                  <ConnectionForm source={source} />
                )}
              </div>
            );
          })}
        </div>
        
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-medium text-blue-900 mb-2">Need help connecting a data source?</h3>
          <p className="text-sm text-blue-700 mb-3">
            Follow our integration guides to connect your analytics platforms and start getting real insights.
          </p>
          <div className="space-y-2">
            <div className="text-sm text-blue-700">
              <strong>Google Analytics:</strong> Requires OAuth authentication and GA4 property access
            </div>
            <div className="text-sm text-blue-700">
              <strong>Mixpanel:</strong> Get your Project ID and API Secret from Project Settings
            </div>
            <div className="text-sm text-blue-700">
              <strong>Amplitude:</strong> Find API credentials in your Amplitude project settings
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Data Source Info Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Database className="w-5 h-5 text-blue-600" />
            <div>
              <div className="font-medium text-blue-900">
                Currently viewing: {availableDataSources.find(s => s.id === dataSource)?.name || 'Demo Data'}
              </div>
              <div className="text-sm text-blue-700">
                {dataSource === 'demo' 
                  ? 'This is sample data for demonstration purposes. Connect real data sources for actual insights.'
                  : `Data last updated: ${availableDataSources.find(s => s.id === dataSource)?.lastSync || 'Unknown'}`
                }
              </div>
            </div>
          </div>
          <button
            onClick={() => setShowDataSourceModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
          >
            Manage Sources
          </button>
        </div>
      </div>

      {loading && (
        <div className="flex items-center justify-center p-8">
          <RefreshCw className="w-6 h-6 animate-spin text-purple-600 mr-2" />
          <span>Loading dashboard data...</span>
        </div>
      )}

      {/* Date Range Selector */}
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="last7days">Last 7 days</option>
            <option value="last30days">Last 30 days</option>
            <option value="last90days">Last 90 days</option>
          </select>
          <button
            onClick={() => setCompareMode(!compareMode)}
            className={`px-4 py-2 rounded-lg border ${compareMode ? 'bg-purple-100 border-purple-300' : 'border-gray-300'}`}
          >
            Compare to previous period
          </button>
          <button
            onClick={loadAllData}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </button>
        </div>
        <button
          onClick={exportReport}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center"
        >
          <Download className="w-4 h-4 mr-2" />
          Export Report
        </button>
      </div>

      {/* Real-time Users */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm opacity-90 mb-1 flex items-center">
              Real-time Users
              {dataSource === 'demo' && (
                <span className="ml-2 px-2 py-1 bg-white bg-opacity-20 rounded text-xs">
                  DEMO
                </span>
              )}
            </div>
            <div className="text-4xl font-bold">{realTimeUsers}</div>
            <div className="text-sm opacity-75 mt-2">
              {dataSource === 'demo' 
                ? 'Simulated active users (demo data)' 
                : 'Active on site right now'
              }
            </div>
          </div>
          <div className="relative">
            <div className={`absolute inset-0 bg-white opacity-25 rounded-full ${dataSource === 'demo' ? 'animate-pulse' : 'animate-ping'}`}></div>
            <Eye className="w-12 h-12 relative" />
          </div>
        </div>
      </div>

      {/* Key Metrics Grid */}
      {businessMetrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Users"
            value={businessMetrics.users.value}
            change={businessMetrics.users.change}
            icon={Users}
          />
          <MetricCard
            title="Revenue"
            value={businessMetrics.revenue.value}
            change={businessMetrics.revenue.change}
            icon={DollarSign}
            format="currency"
          />
          <MetricCard
            title="Conversion Rate"
            value={businessMetrics.conversionRate.value}
            change={businessMetrics.conversionRate.change}
            icon={Target}
            format="percentage"
          />
          <MetricCard
            title="Avg. Session Duration"
            value={businessMetrics.avgDuration.value}
            change={businessMetrics.avgDuration.change}
            icon={Clock}
            format="duration"
          />
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Trend Chart */}
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold mb-4">User Trend</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={timeSeriesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="users" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} />
              {compareMode && (
                <Area type="monotone" dataKey="sessions" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Traffic Sources */}
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold mb-4">Traffic Sources</h3>
          {dataSource === 'demo' && (
            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center text-sm text-yellow-800">
                <AlertCircle className="w-4 h-4 mr-2" />
                This is sample traffic data. Connect Google Analytics or other sources for real insights.
              </div>
            </div>
          )}
          <div className="space-y-3">
            {trafficSourceData.map((source, index) => (
              <div key={source.source} className="flex items-center justify-between">
                <div className="flex items-center flex-1">
                  <div className="w-2 h-2 rounded-full mr-3" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                  <span className="text-sm">{source.source}</span>
                </div>
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-gray-500">{source.users.toLocaleString()} users</span>
                  <span className="text-sm font-medium">{source.conversion}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Device Breakdown and Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Device Breakdown */}
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold mb-4">Device Breakdown</h3>
          {dataSource === 'demo' && (
            <div className="mb-4 text-xs text-gray-500 bg-gray-50 p-2 rounded">
              📱 Demo device distribution based on industry averages
            </div>
          )}
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={deviceData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="percentage"
              >
                {deviceData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2">
            {deviceData.map((device, index) => (
              <div key={device.device} className="flex items-center justify-between text-sm">
                <div className="flex items-center">
                  {device.device === 'Desktop' && <Monitor className="w-4 h-4 mr-2" />}
                  {device.device === 'Mobile' && <Smartphone className="w-4 h-4 mr-2" />}
                  {device.device === 'Tablet' && <Tablet className="w-4 h-4 mr-2" />}
                  <span>{device.device}</span>
                </div>
                <span className="font-medium">{device.percentage}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Conversion Funnel */}
        <div className="lg:col-span-2 bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold mb-4">Conversion Funnel</h3>
          {dataSource === 'demo' && (
            <div className="mb-4 text-xs text-gray-500 bg-gray-50 p-2 rounded">
              🎯 Sample conversion funnel - connect your analytics to see real user journey data
            </div>
          )}
          <div className="space-y-3">
            {funnelData.map((stage, index) => (
              <div key={stage.stage}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium">{stage.stage}</span>
                  <span className="text-sm text-gray-500">{stage.users.toLocaleString()} ({stage.percentage}%)</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-8">
                  <div
                    className="h-8 rounded-full flex items-center px-3 text-white text-xs font-medium"
                    style={{
                      width: `${stage.percentage}%`,
                      backgroundColor: COLORS[index % COLORS.length]
                    }}
                  >
                    {index > 0 && (
                      <span className="ml-auto mr-2">
                        ↓ {((funnelData[index - 1].users - stage.users) / funnelData[index - 1].users * 100).toFixed(1)}%
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Pages Table */}
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold mb-4">Top Pages Performance</h3>
        {dataSource === 'demo' && (
          <div className="mb-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
            <div className="flex items-center text-sm text-gray-600">
              <FileText className="w-4 h-4 mr-2" />
              Sample page performance data. Connect your analytics platform to see real page metrics.
            </div>
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4 font-medium text-gray-700">Page</th>
                <th className="text-right py-3 px-4 font-medium text-gray-700">Page Views</th>
                <th className="text-right py-3 px-4 font-medium text-gray-700">Avg. Time</th>
                <th className="text-right py-3 px-4 font-medium text-gray-700">Bounce Rate</th>
                <th className="text-right py-3 px-4 font-medium text-gray-700">Exit Rate</th>
              </tr>
            </thead>
            <tbody>
              {pagePerformance.map((page) => (
                <tr key={page.page} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <span className="text-blue-600 hover:underline cursor-pointer">{page.page}</span>
                  </td>
                  <td className="text-right py-3 px-4">{page.views.toLocaleString()}</td>
                  <td className="text-right py-3 px-4">{page.avgTime}s</td>
                  <td className="text-right py-3 px-4">{page.bounceRate}%</td>
                  <td className="text-right py-3 px-4">{page.exitRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      {showDataSourceModal && <DataSourceModal />}
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6">
      {/* Segment Selector */}
      <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Filter className="w-5 h-5 text-gray-500" />
            <select
              value={selectedSegment}
              onChange={(e) => setSelectedSegment(e.target.value)}
              className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">All Users</option>
              <option value="new">New Users</option>
              <option value="returning">Returning Users</option>
              <option value="mobile">Mobile Users</option>
              <option value="desktop">Desktop Users</option>
              <option value="converters">Converters</option>
            </select>
            <button className="px-4 py-2 text-purple-600 border border-purple-300 rounded-lg hover:bg-purple-50">
              + Add Filter
            </button>
          </div>
          <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
            Save Segment
          </button>
        </div>
      </div>

      {/* Advanced Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Flow */}
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold mb-4">User Flow Analysis</h3>
          <div className="space-y-2">
            <div className="flex items-center">
              <div className="w-32 bg-blue-100 rounded p-2 text-xs text-center">Landing Page</div>
              <ChevronRight className="w-4 h-4 mx-2 text-gray-400" />
              <div className="w-32 bg-blue-100 rounded p-2 text-xs text-center">Product Browse</div>
              <ChevronRight className="w-4 h-4 mx-2 text-gray-400" />
              <div className="w-32 bg-green-100 rounded p-2 text-xs text-center">Checkout</div>
            </div>
            <div className="flex items-center ml-36">
              <div className="w-32 bg-red-100 rounded p-2 text-xs text-center">Exit (23%)</div>
            </div>
          </div>
        </div>

        {/* Cohort Analysis */}
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold mb-4">Cohort Retention</h3>
          <div className="overflow-x-auto">
            <table className="text-xs">
              <thead>
                <tr>
                  <th className="px-2 py-1">Cohort</th>
                  <th className="px-2 py-1">Week 0</th>
                  <th className="px-2 py-1">Week 1</th>
                  <th className="px-2 py-1">Week 2</th>
                  <th className="px-2 py-1">Week 3</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="px-2 py-1 font-medium">Jan 1-7</td>
                  <td className="px-2 py-1 bg-green-100">100%</td>
                  <td className="px-2 py-1 bg-green-50">42%</td>
                  <td className="px-2 py-1 bg-yellow-50">28%</td>
                  <td className="px-2 py-1 bg-orange-50">18%</td>
                </tr>
                <tr>
                  <td className="px-2 py-1 font-medium">Jan 8-14</td>
                  <td className="px-2 py-1 bg-green-100">100%</td>
                  <td className="px-2 py-1 bg-green-50">45%</td>
                  <td className="px-2 py-1 bg-yellow-50">31%</td>
                  <td className="px-2 py-1">-</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Upload Custom Data */}
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold mb-4">Import Custom Data</h3>
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <Database className="w-12 h-12 mx-auto text-gray-400 mb-4" />
          <label className="cursor-pointer">
            <span className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 inline-block">
              Upload CSV/Excel
            </span>
            <input type="file" accept=".csv,.xlsx" onChange={handleFileUpload} className="hidden" />
          </label>
          <p className="text-sm text-gray-500 mt-4">
            Import your business data to analyze alongside web analytics
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <BarChart3 className="w-8 h-8 text-purple-600 mr-3" />
              <h1 className="text-xl font-bold text-gray-900">Business Analytics Platform</h1>
              {dataSource === 'demo' && (
                <span className="ml-3 px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full">
                  DEMO MODE
                </span>
              )}
            </div>
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => setShowDataSourceModal(true)}
                className="flex items-center px-3 py-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <Database className="w-4 h-4 mr-2" />
                Data Sources
              </button>
              <button className="p-2 text-gray-500 hover:text-gray-700">
                <Search className="w-5 h-5" />
              </button>
              <button className="p-2 text-gray-500 hover:text-gray-700">
                <Settings className="w-5 h-5" />
              </button>
              <div className="flex items-center px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                <div className={`w-2 h-2 bg-green-500 rounded-full mr-2 ${dataSource === 'demo' ? 'animate-pulse' : 'animate-ping'}`}></div>
                {dataSource === 'demo' ? 'Demo' : 'Live'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'dashboard'
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <TrendingUp className="inline-block w-4 h-4 mr-2" />
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'analytics'
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Activity className="inline-block w-4 h-4 mr-2" />
              Analytics
            </button>
            <button
              onClick={() => setActiveTab('learn')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'learn'
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Book className="inline-block w-4 h-4 mr-2" />
              Learn
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'analytics' && renderAnalytics()}
        
        {activeTab === 'learn' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold mb-2 text-gray-900">
                    {lessons[currentLesson].title}
                  </h2>
                  <div className="flex items-center text-sm text-gray-500">
                    <Book className="w-4 h-4 mr-1" />
                    Lesson {currentLesson + 1} of {lessons.length}
                  </div>
                </div>
                
                <p className="text-gray-700 mb-6 leading-relaxed">{lessons[currentLesson].content}</p>
                
                <div className="bg-purple-50 rounded-lg p-4 mb-6">
                  <h3 className="font-semibold mb-3 text-purple-900">Key Concepts</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {lessons[currentLesson].concepts.map((concept, i) => (
                      <div key={i} className="flex items-center">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                        <span className="text-sm">{concept}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-blue-50 rounded-lg p-4">
                  <h3 className="font-semibold mb-2 text-blue-900">
                    <Zap className="inline-block w-4 h-4 mr-2" />
                    Practice Exercise
                  </h3>
                  <p className="text-gray-700 mb-3">{lessons[currentLesson].practice}</p>
                  <button
                    onClick={() => {
                      setActiveTab('dashboard');
                      if (!completedLessons.includes(currentLesson)) {
                        setCompletedLessons([...completedLessons, currentLesson]);
                      }
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Start Practice
                  </button>
                </div>

                <div className="flex justify-between mt-6">
                  <button
                    onClick={() => setCurrentLesson(Math.max(0, currentLesson - 1))}
                    disabled={currentLesson === 0}
                    className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setCurrentLesson(Math.min(lessons.length - 1, currentLesson + 1))}
                    disabled={currentLesson === lessons.length - 1}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next Lesson
                  </button>
                </div>
              </div>
            </div>

            <div>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                <h3 className="font-semibold mb-4">Learning Path</h3>
                <div className="space-y-2">
                  {lessons.map((lesson, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentLesson(i)}
                      className={`w-full text-left p-3 rounded-lg transition-colors ${
                        currentLesson === i
                          ? 'bg-purple-100 text-purple-700'
                          : completedLessons.includes(i)
                          ? 'bg-green-50 text-green-700'
                          : 'bg-gray-50 hover:bg-gray-100'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{lesson.title}</span>
                        {completedLessons.includes(i) && (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="font-semibold mb-4">Your Progress</h3>
                <div className="mb-4">
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>Overall Completion</span>
                    <span>{Math.round((completedLessons.length / lessons.length) * 100)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-purple-600 to-blue-600 h-2 rounded-full transition-all"
                      style={{ width: `${(completedLessons.length / lessons.length) * 100}%` }}
                    />
                  </div>
                </div>
                <div className="text-sm text-gray-600">
                  <div className="flex items-center justify-between mb-2">
                    <span>Lessons Completed</span>
                    <span className="font-medium">{completedLessons.length}/{lessons.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Time Invested</span>
                    <span className="font-medium">2h 34m</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BusinessAnalyticsTool;