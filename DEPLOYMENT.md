# Atmos Web MVP - Deployment Guide

Complete deployment guide for the Atmos Web MVP, optimized for Vercel with demo and production modes.

## Quick Deploy Links

- 🚀 **Instant Demo Deploy**: [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-org/atmos-web-mvp&env=DEMO_MODE&envDescription=Demo%20mode%20for%20testing&envLink=https://github.com/your-org/atmos-web-mvp/blob/main/.env.example)
- 📋 **Production Setup**: Requires Mubert API credentials

## Deployment Options

### Option 1: Demo Mode (Zero Configuration)

Perfect for immediate testing and stakeholder demonstrations.

```bash
# 1. Clone repository
git clone https://github.com/your-org/atmos-web-mvp
cd atmos-web-mvp

# 2. Deploy to Vercel (demo mode by default)
npx vercel

# 3. Visit deployed URL
# Demo mode is active - no API keys required
```

**Demo Mode Features:**
- ✅ Immediate deployment
- ✅ Mock audio generation
- ✅ Full UI functionality
- ✅ Visual parameter feedback
- ❌ Limited to demo tracks

### Option 2: Production Mode (Mubert Integration)

For real AI music generation with unlimited variety.

#### Step 1: Get Mubert API Credentials

1. Visit [Mubert.com](https://mubert.com/api)
2. Sign up for business API access
3. Get your Customer ID and Access Token

#### Step 2: Deploy with Credentials

```bash
# Method A: Vercel CLI with environment variables
npx vercel \
  --env DEMO_MODE=false \
  --env MUBERT_CUSTOMER_ID=your_customer_id \
  --env MUBERT_ACCESS_TOKEN=your_access_token

# Method B: Vercel dashboard configuration
# (See Environment Variables section below)
```

## Environment Variables

### Required for Production Mode

| Variable | Description | Example |
|----------|-------------|---------|
| `DEMO_MODE` | Set to `false` for production | `false` |
| `MUBERT_CUSTOMER_ID` | Your Mubert customer ID | `cust_abc123` |
| `MUBERT_ACCESS_TOKEN` | Your Mubert API token | `token_xyz789` |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `MUBERT_BASE_URL` | Mubert API endpoint | `https://music-api.mubert.com/api/v3` |

### Vercel Dashboard Setup

1. Go to your project in [Vercel Dashboard](https://vercel.com/dashboard)
2. Navigate to **Settings** → **Environment Variables**
3. Add the following variables:

```bash
# Production configuration
DEMO_MODE=false
MUBERT_CUSTOMER_ID=your_customer_id_here
MUBERT_ACCESS_TOKEN=your_access_token_here

# Optional: Custom API endpoint
MUBERT_BASE_URL=https://music-api.mubert.com/api/v3
```

4. **Redeploy** your application to apply changes

## Alternative Deployment Platforms

### Netlify

```bash
# 1. Build the application
npm run build

# 2. Deploy to Netlify
# Upload the .next/ directory
# Configure environment variables in Netlify dashboard
```

### Self-Hosted (Docker)

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000
CMD ["npm", "start"]
```

```bash
# Build and run
docker build -t atmos-web-mvp .
docker run -p 3000:3000 \
  -e DEMO_MODE=false \
  -e MUBERT_CUSTOMER_ID=your_id \
  -e MUBERT_ACCESS_TOKEN=your_token \
  atmos-web-mvp
```

### Traditional Hosting

```bash
# 1. Install dependencies and build
npm install
npm run build

# 2. Start production server
npm start

# 3. Configure reverse proxy (nginx/Apache)
# Point to http://localhost:3000
```

## Performance Optimization

### Vercel Specific

The app includes Vercel optimizations:

- **Edge Functions**: API routes optimized for edge deployment
- **Image Optimization**: Automatic image optimization
- **Caching**: Aggressive caching of static assets
- **Compression**: Automatic Gzip/Brotli compression

### Custom Optimizations

```javascript
// next.config.js optimizations included:
module.exports = {
  // Experimental features for better performance
  experimental: {
    appDir: true,
  },
  
  // Webpack optimizations for audio handling
  webpack: (config) => {
    config.module.rules.push({
      test: /\.mp3$/,
      type: 'asset/resource',
    });
    return config;
  },
  
  // CORS headers for audio streaming
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Cross-Origin-Embedder-Policy',
            value: 'unsafe-none',
          },
        ],
      },
    ];
  },
};
```

## Domain Configuration

### Custom Domain

1. **Add domain in Vercel**:
   - Go to Project Settings → Domains
   - Add your custom domain

2. **DNS Configuration**:
   ```bash
   # CNAME record
   music.yourdomain.com → your-app.vercel.app
   
   # Or A record for apex domain
   yourdomain.com → 76.76.19.61 (Vercel IP)
   ```

3. **SSL Certificate**:
   - Automatically provisioned by Vercel
   - Let's Encrypt integration

### Subdomain Setup

For restaurant-specific installations:
```bash
# DNS examples
restaurant1.yourmusicplatform.com → atmos-restaurant1.vercel.app
cafe-central.yourmusicplatform.com → atmos-cafe-central.vercel.app
```

## Monitoring and Analytics

### Built-in Monitoring

The app includes performance monitoring:

```javascript
// Automatic tracking:
- Audio engine uptime
- Queue depth and buffer status
- Error rates and types
- Browser compatibility metrics
```

### Vercel Analytics

Enable in Vercel dashboard:
1. Go to **Analytics** tab
2. Enable **Web Analytics**
3. View real-time performance metrics

### Custom Analytics

Add Google Analytics or other services:

```javascript
// pages/_app.tsx
import { GoogleAnalytics } from 'nextjs-google-analytics';

export default function App({ Component, pageProps }) {
  return (
    <>
      <GoogleAnalytics trackingId="GA_TRACKING_ID" />
      <Component {...pageProps} />
    </>
  );
}
```

## Security Considerations

### Environment Variables

- ✅ **Never commit API keys** to version control
- ✅ **Use Vercel environment variables** for secrets
- ✅ **Separate staging/production** credentials
- ❌ **Don't use API keys in client-side code**

### HTTPS and CORS

```javascript
// Security headers included:
- X-Content-Type-Options: nosniff
- X-Frame-Options: DENY
- X-XSS-Protection: 1; mode=block
- Strict-Transport-Security: max-age=31536000
```

### API Rate Limiting

Production mode includes rate limiting protection:
- Debounced API calls (2.2 second delay)
- Circuit breaker for failed requests
- Automatic fallback to cached tracks

## Troubleshooting

### Common Deployment Issues

**Build Failures:**
```bash
# Check Node.js version (requires 18+)
node --version

# Clear npm cache
npm cache clean --force
npm install
```

**Environment Variable Issues:**
```bash
# Verify variables are set
npx vercel env ls

# Test locally with production variables
npx vercel dev
```

**Audio Playback Issues:**
```bash
# Check browser autoplay policy
# Ensure HTTPS deployment
# Verify CORS headers
```

### Debug Mode

Add `?debug=true` to any URL for detailed logging:
- Environment variable values
- API request/response details
- Audio engine state changes
- Browser compatibility status

### Support

- 📖 **Documentation**: [Full docs](./README.md)
- 🐛 **Issues**: [GitHub Issues](https://github.com/your-org/atmos-web-mvp/issues)
- 💬 **Discord**: [Community Support](https://discord.gg/atmos)
- 📧 **Email**: support@atmos.music

---

## Deployment Checklist

### Pre-Deployment
- [ ] Test in demo mode locally
- [ ] Configure environment variables
- [ ] Test Mubert API credentials (production only)
- [ ] Run `npm run build` successfully
- [ ] Run `npm run test` with passing tests

### Post-Deployment
- [ ] Verify demo/production mode working
- [ ] Test audio playback across browsers
- [ ] Check mobile responsiveness
- [ ] Verify PWA installation
- [ ] Monitor error rates in dashboard

### Production Readiness
- [ ] Custom domain configured
- [ ] SSL certificate active
- [ ] Analytics tracking enabled
- [ ] Performance monitoring setup
- [ ] Error reporting configured
- [ ] Backup/rollback strategy defined