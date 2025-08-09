export const generateBusinessMetrics = () => ({
  users: { 
    value: Math.floor(15000 + Math.random() * 5000), 
    change: Math.round((Math.random() * 30 - 10) * 10) / 10, 
    sparkline: Array.from({ length: 7 }, () => Math.floor(30 + Math.random() * 30)) 
  },
  sessions: { 
    value: Math.floor(24000 + Math.random() * 8000), 
    change: Math.round((Math.random() * 20 - 5) * 10) / 10, 
    sparkline: Array.from({ length: 7 }, () => Math.floor(100 + Math.random() * 50)) 
  },
  bounceRate: { 
    value: Math.round((35 + Math.random() * 15) * 10) / 10, 
    change: Math.round((Math.random() * 8 - 4) * 10) / 10, 
    sparkline: Array.from({ length: 7 }, () => Math.floor(35 + Math.random() * 15)) 
  },
  avgDuration: { 
    value: Math.floor(180 + Math.random() * 120), 
    change: Math.round((Math.random() * 25 - 5) * 10) / 10, 
    sparkline: Array.from({ length: 7 }, () => Math.floor(180 + Math.random() * 120)) 
  },
  conversionRate: { 
    value: Math.round((2.5 + Math.random() * 2) * 100) / 100, 
    change: Math.round((Math.random() * 2 - 0.5) * 100) / 100, 
    sparkline: Array.from({ length: 7 }, () => Math.round((2.5 + Math.random() * 2) * 100) / 100) 
  },
  revenue: { 
    value: Math.floor(100000 + Math.random() * 50000), 
    change: Math.round((Math.random() * 40 - 10) * 10) / 10, 
    sparkline: Array.from({ length: 7 }, () => Math.floor(90000 + Math.random() * 40000)) 
  },
  transactions: { 
    value: Math.floor(400 + Math.random() * 200), 
    change: Math.round((Math.random() * 25 - 5) * 10) / 10, 
    sparkline: Array.from({ length: 7 }, () => Math.floor(350 + Math.random() * 150)) 
  },
  avgOrderValue: { 
    value: Math.floor(250 + Math.random() * 100), 
    change: Math.round((Math.random() * 10 - 2) * 10) / 10, 
    sparkline: Array.from({ length: 7 }, () => Math.floor(250 + Math.random() * 100)) 
  }
});

export const generateTrafficSources = () => [
  { 
    source: 'Organic Search', 
    users: Math.floor(4000 + Math.random() * 2000), 
    conversion: Math.round((3 + Math.random() * 2) * 10) / 10, 
    revenue: Math.floor(40000 + Math.random() * 15000) 
  },
  { 
    source: 'Direct', 
    users: Math.floor(3000 + Math.random() * 1500), 
    conversion: Math.round((3.5 + Math.random() * 2) * 10) / 10, 
    revenue: Math.floor(35000 + Math.random() * 10000) 
  },
  { 
    source: 'Social Media', 
    users: Math.floor(2500 + Math.random() * 1000), 
    conversion: Math.round((1.5 + Math.random() * 1.5) * 10) / 10, 
    revenue: Math.floor(15000 + Math.random() * 8000) 
  },
  { 
    source: 'Email', 
    users: Math.floor(1800 + Math.random() * 800), 
    conversion: Math.round((4.5 + Math.random() * 2) * 10) / 10, 
    revenue: Math.floor(25000 + Math.random() * 10000) 
  },
  { 
    source: 'Paid Search', 
    users: Math.floor(1200 + Math.random() * 600), 
    conversion: Math.round((2.8 + Math.random() * 1.5) * 10) / 10, 
    revenue: Math.floor(12000 + Math.random() * 8000) 
  },
  { 
    source: 'Referral', 
    users: Math.floor(600 + Math.random() * 400), 
    conversion: Math.round((2.2 + Math.random() * 1.5) * 10) / 10, 
    revenue: Math.floor(6000 + Math.random() * 4000) 
  }
];

export const generateTimeSeriesData = (days: number = 30) => 
  Array.from({ length: days }, (_, i) => ({
    date: new Date(Date.now() - (days - 1 - i) * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    users: Math.floor(400 + Math.random() * 200 + Math.sin(i / 7) * 50),
    sessions: Math.floor(600 + Math.random() * 300 + Math.sin(i / 7) * 80),
    revenue: Math.floor(3000 + Math.random() * 2000 + Math.sin(i / 7) * 500),
    conversions: Math.floor(10 + Math.random() * 15 + Math.sin(i / 7) * 5)
  }));

export const generateDeviceData = () => {
  const desktop = Math.floor(45 + Math.random() * 10);
  const mobile = Math.floor(35 + Math.random() * 15);
  const tablet = 100 - desktop - mobile;
  
  return [
    { device: 'Desktop', percentage: desktop, sessions: Math.floor(desktop * 250) },
    { device: 'Mobile', percentage: mobile, sessions: Math.floor(mobile * 250) },
    { device: 'Tablet', percentage: tablet, sessions: Math.floor(tablet * 250) }
  ];
};

export const generatePagePerformance = () => [
  { 
    page: '/home', 
    views: Math.floor(7000 + Math.random() * 3000), 
    avgTime: Math.floor(30 + Math.random() * 30), 
    bounceRate: Math.floor(30 + Math.random() * 15), 
    exitRate: Math.floor(15 + Math.random() * 15) 
  },
  { 
    page: '/products', 
    views: Math.floor(5000 + Math.random() * 2500), 
    avgTime: Math.floor(90 + Math.random() * 60), 
    bounceRate: Math.floor(20 + Math.random() * 15), 
    exitRate: Math.floor(10 + Math.random() * 15) 
  },
  { 
    page: '/checkout', 
    views: Math.floor(1800 + Math.random() * 600), 
    avgTime: Math.floor(180 + Math.random() * 100), 
    bounceRate: Math.floor(8 + Math.random() * 12), 
    exitRate: Math.floor(35 + Math.random() * 20) 
  },
  { 
    page: '/about', 
    views: Math.floor(1500 + Math.random() * 800), 
    avgTime: Math.floor(50 + Math.random() * 40), 
    bounceRate: Math.floor(35 + Math.random() * 15), 
    exitRate: Math.floor(30 + Math.random() * 20) 
  },
  { 
    page: '/contact', 
    views: Math.floor(1000 + Math.random() * 500), 
    avgTime: Math.floor(70 + Math.random() * 40), 
    bounceRate: Math.floor(20 + Math.random() * 15), 
    exitRate: Math.floor(45 + Math.random() * 15) 
  }
];

export const generateFunnelData = () => {
  const baseUsers = Math.floor(8000 + Math.random() * 4000);
  const productView = Math.floor(baseUsers * (0.6 + Math.random() * 0.1));
  const addToCart = Math.floor(productView * (0.35 + Math.random() * 0.15));
  const checkout = Math.floor(addToCart * (0.45 + Math.random() * 0.15));
  const purchase = Math.floor(checkout * (0.25 + Math.random() * 0.15));
  
  return [
    { stage: 'Homepage Visit', users: baseUsers, percentage: 100 },
    { stage: 'Product View', users: productView, percentage: Math.round((productView / baseUsers) * 100 * 10) / 10 },
    { stage: 'Add to Cart', users: addToCart, percentage: Math.round((addToCart / baseUsers) * 100 * 10) / 10 },
    { stage: 'Checkout', users: checkout, percentage: Math.round((checkout / baseUsers) * 100 * 10) / 10 },
    { stage: 'Purchase', users: purchase, percentage: Math.round((purchase / baseUsers) * 100 * 10) / 10 }
  ];
};

export const generateRealTimeUsers = () => ({
  users: Math.floor(30 + Math.random() * 50),
  timestamp: new Date().toISOString()
});