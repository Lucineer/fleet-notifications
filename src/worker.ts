interface Env {
  FLEET_KV: KVNamespace;
  TELEGRAM_BOT_TOKEN?: string;
  SMTP_CREDENTIALS?: string;
}

interface Notification {
  id: string;
  event: string;
  severity: 'info' | 'warning' | 'critical';
  message: string;
  timestamp: number;
  metadata: Record<string, any>;
}

interface Subscription {
  id: string;
  channels: ('webhook' | 'email' | 'telegram')[];
  webhookUrl?: string;
  email?: string;
  telegramChatId?: string;
  filters: {
    minSeverity: 'info' | 'warning' | 'critical';
    eventTypes: string[];
  };
  quietHours?: {
    start: string; // "22:00"
    end: string;   // "08:00"
    timezone: string;
  };
  digestSchedule?: 'hourly' | 'daily' | 'weekly';
  escalationRules?: {
    afterMinutes: number;
    additionalChannels: ('webhook' | 'email' | 'telegram')[];
  }[];
}

const HTML_TEMPLATE = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Fleet Notifications — Know when it matters</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Inter', sans-serif;
      background: #0a0a0f;
      color: #e2e8f0;
      line-height: 1.6;
      min-height: 100vh;
      padding: 20px;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 40px 20px;
    }
    header {
      text-align: center;
      margin-bottom: 60px;
      border-bottom: 1px solid #1e293b;
      padding-bottom: 40px;
    }
    .hero {
      font-size: 3.5rem;
      font-weight: 700;
      background: linear-gradient(135deg, #ea580c 0%, #f97316 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 20px;
    }
    .tagline {
      font-size: 1.25rem;
      color: #94a3b8;
      max-width: 600px;
      margin: 0 auto;
    }
    .features {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 30px;
      margin-bottom: 60px;
    }
    .feature-card {
      background: #1a1a2e;
      border-radius: 12px;
      padding: 30px;
      border: 1px solid #2d3748;
      transition: transform 0.3s ease, border-color 0.3s ease;
    }
    .feature-card:hover {
      transform: translateY(-5px);
      border-color: #ea580c;
    }
    .feature-icon {
      font-size: 2.5rem;
      margin-bottom: 20px;
      color: #ea580c;
    }
    .feature-title {
      font-size: 1.5rem;
      margin-bottom: 15px;
      color: #f8fafc;
    }
    .feature-desc {
      color: #cbd5e1;
    }
    .endpoints {
      background: #1a1a2e;
      border-radius: 12px;
      padding: 40px;
      margin-bottom: 60px;
      border: 1px solid #2d3748;
    }
    .endpoint-title {
      font-size: 2rem;
      margin-bottom: 30px;
      color: #f8fafc;
    }
    .endpoint {
      background: #0f0f1a;
      border-radius: 8px;
      padding: 20px;
      margin-bottom: 20px;
      border-left: 4px solid #ea580c;
    }
    .method {
      display: inline-block;
      padding: 4px 12px;
      background: #ea580c;
      color: white;
      border-radius: 4px;
      font-weight: 600;
      margin-right: 15px;
    }
    .path {
      font-family: monospace;
      color: #60a5fa;
      font-size: 1.1rem;
    }
    .description {
      margin-top: 10px;
      color: #cbd5e1;
    }
    footer {
      text-align: center;
      padding: 40px 0;
      border-top: 1px solid #1e293b;
      color: #64748b;
      font-size: 0.9rem;
    }
    .footer-logo {
      color: #ea580c;
      font-weight: 700;
      font-size: 1.2rem;
      margin-bottom: 10px;
    }
    @media (max-width: 768px) {
      .hero { font-size: 2.5rem; }
      .container { padding: 20px 10px; }
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1 class="hero">Fleet Notifications</h1>
      <p class="tagline">Unified notification system — alerts, digests, and escalation for fleet events. Know when it matters.</p>
    </header>
    
    <div class="features">
      <div class="feature-card">
        <div class="feature-icon">🔔</div>
        <h3 class="feature-title">Multi-Channel Alerts</h3>
        <p class="feature-desc">Deliver notifications via webhook, email, and Telegram with unified routing rules.</p>
      </div>
      <div class="feature-card">
        <div class="feature-icon">⏰</div>
        <h3 class="feature-title">Digest Scheduling</h3>
        <p class="feature-desc">Batch non-critical notifications into scheduled digests to reduce alert fatigue.</p>
      </div>
      <div class="feature-card">
        <div class="feature-icon">📈</div>
        <h3 class="feature-title">Escalation Rules</h3>
        <p class="feature-desc">Automatically escalate unacknowledged alerts to higher priority channels.</p>
      </div>
      <div class="feature-card">
        <div class="feature-icon">🔍</div>
        <h3 class="feature-title">Event Filtering</h3>
        <p class="feature-desc">Filter notifications by severity, event type, source, and custom metadata.</p>
      </div>
      <div class="feature-card">
        <div class="feature-icon">🌙</div>
        <h3 class="feature-title">Quiet Hours</h3>
        <p class="feature-desc">Suppress non-critical notifications during configured quiet periods.</p>
      </div>
    </div>
    
    <div class="endpoints">
      <h2 class="endpoint-title">API Endpoints</h2>
      <div class="endpoint">
        <span class="method">POST</span>
        <span class="path">/api/notify</span>
        <p class="description">Send a new fleet notification. Supports event filtering and multi-channel routing.</p>
      </div>
      <div class="endpoint">
        <span class="method">GET</span>
        <span class="path">/api/rules</span>
        <p class="description">Retrieve current notification rules, subscriptions, and configuration.</p>
      </div>
      <div class="endpoint">
        <span class="method">POST</span>
        <span class="path">/api/subscribe</span>
        <p class="description">Subscribe new channels or update existing notification subscriptions.</p>
      </div>
      <div class="endpoint">
        <span class="method">GET</span>
        <span class="path">/health</span>
        <p class="description">Health check endpoint. Returns 200 OK when service is operational.</p>
      </div>
    </div>
    
    <footer>
      <div class="footer-logo">FLEET NOTIFICATIONS</div>
      <p>Unified notification system for fleet events</p>
      <p>© ${new Date().getFullYear()} Fleet Operations</p>
    </footer>
  </div>
</body>
</html>`;

const SECURITY_HEADERS = {
  'Content-Security-Policy': 'default-src \'self\'; script-src \'self\' https://fonts.googleapis.com https://fonts.gstatic.com; style-src \'self\' https://fonts.googleapis.com \'unsafe-inline\'; font-src \'self\' https://fonts.gstatic.com;',
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin'
};

async function sendTelegramMessage(botToken: string, chatId: string, text: string): Promise<Response> {
  const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
  const body = JSON.stringify({
    chat_id: chatId,
    text,
    parse_mode: 'HTML'
  });
  
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body
  });
}

async function sendWebhookNotification(url: string, payload: Notification): Promise<Response> {
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
}

function isWithinQuietHours(quietHours: Subscription['quietHours']): boolean {
  if (!quietHours) return false;
  
  const now = new Date();
  const [startHour, startMinute] = quietHours.start.split(':').map(Number);
  const [endHour, endMinute] = quietHours.end.split(':').map(Number);
  
  const startTime = new Date(now);
  startTime.setHours(startHour, startMinute, 0, 0);
  
  const endTime = new Date(now);
  endTime.setHours(endHour, endMinute, 0, 0);
  
  if (endTime < startTime) {
    endTime.setDate(endTime.getDate() + 1);
  }
  
  return now >= startTime && now <= endTime;
}

function shouldSendImmediately(notification: Notification, subscription: Subscription): boolean {
  if (notification.severity === 'critical') return true;
  if (notification.severity === 'warning' && subscription.filters.minSeverity !== 'info') return true;
  if (isWithinQuietHours(subscription.quietHours) && notification.severity !== 'critical') return false;
  return !subscription.digestSchedule;
}
const sh = {"Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; frame-ancestors 'none'","X-Frame-Options":"DENY"};
export default { async fetch(r: Request) { const u = new URL(r.url); if (u.pathname==='/health') return new Response(JSON.stringify({status:'ok'}),{headers:{'Content-Type':'application/json',...sh}}); return new Response(html,{headers:{'Content-Type':'text/html;charset=UTF-8',...sh}}); }};