import express from 'express';
import cors from 'cors';
import { 
  generateBusinessMetrics, 
  generateTrafficSources, 
  generateTimeSeriesData, 
  generateDeviceData, 
  generatePagePerformance, 
  generateFunnelData, 
  generateRealTimeUsers 
} from './mockData.js';

const app = express();
const port = 3001;

// Enable CORS for all routes
app.use(cors());
app.use(express.json());

// Simulate some latency for realistic API experience
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Business Metrics Endpoint
app.get('/api/business-metrics', async (req, res) => {
  await delay(200 + Math.random() * 300);
  try {
    const { source = 'demo' } = req.query;
    const metrics = generateBusinessMetrics();
    
    // Add metadata about data source
    const response = {
      ...metrics,
      metadata: {
        source,
        lastUpdated: new Date().toISOString(),
        isDemo: source === 'demo',
        dataQuality: source === 'demo' ? 'simulated' : 'live'
      }
    };
    
    res.json(response);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch business metrics' });
  }
});

// Traffic Sources Endpoint
app.get('/api/traffic-sources', async (req, res) => {
  await delay(150 + Math.random() * 200);
  try {
    const { source = 'demo' } = req.query;
    const sources = generateTrafficSources();
    
    const response = {
      data: sources,
      metadata: {
        source,
        lastUpdated: new Date().toISOString(),
        isDemo: source === 'demo',
        totalSources: sources.length
      }
    };
    
    res.json(response);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch traffic sources' });
  }
});

// Time Series Data Endpoint
app.get('/api/time-series', async (req, res) => {
  await delay(300 + Math.random() * 200);
  try {
    const { range = 'last30days', source = 'demo' } = req.query;
    let days = 30;
    
    switch (range) {
      case 'today': days = 1; break;
      case 'yesterday': days = 2; break;
      case 'last7days': days = 7; break;
      case 'last30days': days = 30; break;
      case 'last90days': days = 90; break;
      default: days = 30;
    }
    
    const timeSeriesData = generateTimeSeriesData(days);
    
    const response = {
      data: timeSeriesData,
      metadata: {
        source,
        range,
        days,
        isDemo: source === 'demo'
      }
    };
    
    res.json(response);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch time series data' });
  }
});

// Device Data Endpoint
app.get('/api/device-data', async (req, res) => {
  await delay(100 + Math.random() * 150);
  try {
    const { source = 'demo' } = req.query;
    const deviceData = generateDeviceData();
    
    const response = {
      data: deviceData,
      metadata: {
        source,
        isDemo: source === 'demo',
        note: source === 'demo' ? 'Based on industry averages' : 'Live device data'
      }
    };
    
    res.json(response);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch device data' });
  }
});

// Page Performance Endpoint
app.get('/api/page-performance', async (req, res) => {
  await delay(200 + Math.random() * 200);
  try {
    const { source = 'demo' } = req.query;
    const pagePerformance = generatePagePerformance();
    
    const response = {
      data: pagePerformance,
      metadata: {
        source,
        isDemo: source === 'demo',
        totalPages: pagePerformance.length
      }
    };
    
    res.json(response);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch page performance data' });
  }
});

// Funnel Data Endpoint
app.get('/api/funnel-data', async (req, res) => {
  await delay(150 + Math.random() * 200);
  try {
    const { source = 'demo' } = req.query;
    const funnelData = generateFunnelData();
    
    const response = {
      data: funnelData,
      metadata: {
        source,
        isDemo: source === 'demo',
        conversionRate: funnelData[funnelData.length - 1].percentage
      }
    };
    
    res.json(response);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch funnel data' });
  }
});

// Real-time Users Endpoint
app.get('/api/realtime-users', async (req, res) => {
  await delay(50 + Math.random() * 100);
  try {
    const { source = 'demo' } = req.query;
    const realtimeData = generateRealTimeUsers();
    
    const response = {
      ...realtimeData,
      metadata: {
        source,
        isDemo: source === 'demo',
        updateFrequency: source === 'demo' ? '30s (simulated)' : '30s (live)',
        note: source === 'demo' ? 'Simulated real-time data' : 'Live user count'
      }
    };
    
    res.json(response);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch real-time users' });
  }
});

// Export Report Endpoint
app.post('/api/export-report', async (req, res) => {
  await delay(1000 + Math.random() * 500);
  try {
    const { dateRange, metrics, compareMode, dataSource = 'demo' } = req.body;
    
    // Generate CSV content
    const csvContent = `Date Range: ${dateRange}
Metrics: ${metrics}
Compare Mode: ${compareMode ? 'Enabled' : 'Disabled'}
Data Source: ${dataSource}
Data Type: ${dataSource === 'demo' ? 'Simulated/Demo' : 'Live'}

Generated at: ${new Date().toISOString()}

${dataSource === 'demo' ? 'Demo Analytics Report' : 'Analytics Report'}
======================
Total Users: ${Math.floor(15000 + Math.random() * 5000)}
Total Revenue: $${Math.floor(100000 + Math.random() * 50000)}
Conversion Rate: ${(2.5 + Math.random() * 2).toFixed(2)}%
Avg Session Duration: ${Math.floor(180 + Math.random() * 120)}s

${dataSource === 'demo' ? 'Note: This report contains simulated data for demonstration purposes.' : ''}
`;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="analytics-report-${dateRange}.csv"`);
    res.send(csvContent);
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate report' });
  }
});

// Data Sources Endpoint
app.get('/api/data-sources', async (req, res) => {
  await delay(100);
  try {
    const sources = [
      { id: 'demo', name: 'Demo Data', status: 'connected', lastSync: '2 minutes ago' },
      { id: 'google-analytics', name: 'Google Analytics', status: 'disconnected', lastSync: 'Never' },
      { id: 'mixpanel', name: 'Mixpanel', status: 'disconnected', lastSync: 'Never' }
    ];
    res.json(sources);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch data sources' });
  }
});

// Connection Management Endpoints
app.post('/api/connect/:sourceId', async (req, res) => {
  await delay(1000 + Math.random() * 1000);
  try {
    const { sourceId } = req.params;
    const credentials = req.body;
    
    console.log(`🔌 Attempting to connect to ${sourceId} with credentials:`, Object.keys(credentials));
    
    // Simulate connection validation
    const validationResults = {
      'google-analytics': () => {
        if (!credentials.propertyId) throw new Error('Property ID is required');
        if (credentials.propertyId.length < 5) throw new Error('Invalid Property ID format');
        return { connected: true, message: 'Successfully connected to Google Analytics' };
      },
      'mixpanel': () => {
        if (!credentials.projectId || !credentials.apiSecret) {
          throw new Error('Project ID and API Secret are required');
        }
        if (credentials.apiSecret.length < 10) throw new Error('Invalid API Secret');
        return { connected: true, message: 'Successfully connected to Mixpanel' };
      },
      'amplitude': () => {
        if (!credentials.apiKey || !credentials.secretKey) {
          throw new Error('API Key and Secret Key are required');
        }
        return { connected: true, message: 'Successfully connected to Amplitude' };
      },
      'custom-api': () => {
        if (!credentials.endpoint || !credentials.apiKey) {
          throw new Error('API Endpoint and API Key are required');
        }
        if (!credentials.endpoint.startsWith('http')) {
          throw new Error('API Endpoint must be a valid URL');
        }
        return { connected: true, message: 'Successfully connected to Custom API' };
      }
    };
    
    const validator = validationResults[sourceId];
    if (!validator) {
      return res.status(400).json({ error: 'Unsupported data source' });
    }
    
    const result = validator();
    
    // Store connection (in a real app, this would be in a database)
    console.log(`✅ ${sourceId} connected successfully`);
    
    res.json({
      success: true,
      message: result.message,
      sourceId,
      connectedAt: new Date().toISOString()
    });
    
  } catch (error) {
    console.error(`❌ Connection failed for ${req.params.sourceId}:`, error.message);
    res.status(400).json({ 
      error: error.message,
      sourceId: req.params.sourceId 
    });
  }
});

app.post('/api/disconnect/:sourceId', async (req, res) => {
  await delay(500);
  try {
    const { sourceId } = req.params;
    console.log(`🔌 Disconnecting from ${sourceId}`);
    
    res.json({
      success: true,
      message: `Successfully disconnected from ${sourceId}`,
      sourceId
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to disconnect' });
  }
});

app.get('/api/connection-status/:sourceId', async (req, res) => {
  await delay(200);
  try {
    const { sourceId } = req.params;
    
    // Simulate connection status check
    const isConnected = Math.random() > 0.3; // 70% chance of being connected
    
    res.json({
      sourceId,
      connected: isConnected,
      lastSync: isConnected ? new Date(Date.now() - Math.random() * 3600000).toISOString() : null,
      status: isConnected ? 'active' : 'disconnected'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to check connection status' });
  }
});

// OAuth URL generation (for Google Analytics, etc.)
app.post('/api/auth/:sourceId/oauth-url', async (req, res) => {
  await delay(300);
  try {
    const { sourceId } = req.params;
    
    const oauthUrls = {
      'google-analytics': 'https://accounts.google.com/oauth/authorize?client_id=demo&redirect_uri=http://localhost:3000/oauth/callback&scope=analytics.readonly&response_type=code&state=' + sourceId
    };
    
    const authUrl = oauthUrls[sourceId];
    if (!authUrl) {
      return res.status(400).json({ error: 'OAuth not supported for this source' });
    }
    
    res.json({ authUrl });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate OAuth URL' });
  }
});

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime() 
  });
});

app.listen(port, () => {
  console.log(`🚀 Analytics API server running at http://localhost:${port}`);
  console.log('📊 Available endpoints:');
  console.log('  GET  /api/business-metrics');
  console.log('  GET  /api/traffic-sources');
  console.log('  GET  /api/time-series');
  console.log('  GET  /api/device-data');
  console.log('  GET  /api/page-performance');
  console.log('  GET  /api/funnel-data');
  console.log('  GET  /api/realtime-users');
  console.log('  GET  /api/data-sources');
  console.log('  POST /api/export-report');
  console.log('  GET  /api/health');
});

export default app;