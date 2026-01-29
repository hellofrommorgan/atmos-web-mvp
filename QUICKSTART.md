# 🚀 Atmos Web MVP - Quick Start

Get the Atmos spatial music interface running in 5 minutes.

## Option 1: Instant Demo (30 seconds)

```bash
# Clone and run setup
git clone <repository>
cd atmos-web-mvp
chmod +x setup.sh && ./setup.sh

# Start development server
npm run dev
```

Visit `http://localhost:3000` → **Demo mode active immediately!**

## Option 2: One-Click Vercel Deploy (60 seconds)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-org/atmos-web-mvp&env=DEMO_MODE&envDescription=Demo%20mode%20for%20testing)

Click deploy → Get live URL → **Demo running instantly!**

## What You Get

### ✅ Demo Mode (Default)
- **Spatial interface** with XY pad and social density slider
- **Mock audio generation** with visual parameter feedback
- **Real-time updates** showing BPM, genre, and intensity calculations
- **Cross-browser compatibility** (Chrome, Safari, Firefox)
- **Mobile optimized** with Progressive Web App features

### ✅ Full Interface
- Energy/Sophistication XY control pad
- Social Density slider with visual feedback
- Real-time system status (queue depth, buffer status, uptime)
- Play/Pause controls with skip functionality
- Advanced settings panel with provider information
- Error handling with graceful degradation

## Interface Guide

### XY Pad Controls
```
Sophistication (Y-axis)
    ↑ Refined/Complex
    |     
    |     [●] ← Handle (draggable)
    |     
    ↓ Simple/Accessible
Energy (X-axis) →
Calm ————————————————→ Vibrant
```

### Social Density Slider
```
Individual [——————●————] Social
           Focus    Mixed   Gathering
```

### Status Indicators
- **Queue**: Number of tracks buffered and ready
- **Buffer**: Minutes of audio ready for playback
- **Pipeline**: Hours of generated content available
- **Provider**: Demo mode or Mubert API
- **Uptime**: How long the system has been running

## Production Setup (Optional)

For real AI music generation:

### 1. Get Mubert Credentials
- Visit [Mubert.com](https://mubert.com/api)
- Sign up for business API access
- Get Customer ID and Access Token

### 2. Configure Environment
```bash
# Edit .env.local
DEMO_MODE=false
MUBERT_CUSTOMER_ID=your_customer_id
MUBERT_ACCESS_TOKEN=your_access_token
```

### 3. Restart Server
```bash
npm run dev
# Now using real Mubert API for music generation
```

## Demo Mode vs Production

| Feature | Demo Mode | Production Mode |
|---------|-----------|-----------------|
| **Setup Time** | 30 seconds | 5 minutes |
| **API Keys** | Not required | Mubert credentials needed |
| **Audio Quality** | Mock tones | Professional AI music |
| **Variety** | 8 preset tracks | Unlimited unique tracks |
| **Cost** | Free | Mubert API pricing |
| **Use Case** | Testing, demos | Live restaurant deployment |

## Browser Testing

Test across browsers:
- **Chrome** (recommended): Full feature set
- **Safari**: iOS compatibility testing  
- **Firefox**: Cross-platform verification
- **Mobile browsers**: PWA functionality

## Troubleshooting

### Audio Not Playing
1. Click play button (user interaction required)
2. Check browser autoplay settings
3. Ensure HTTPS in production

### Interface Issues
1. Try different browser
2. Check browser developer console
3. Refresh page to reset state

### API Errors (Production Mode)
1. Verify Mubert credentials
2. Check environment variables
3. Review network connectivity

## Next Steps

### For Developers
- Explore codebase in `src/` directory
- Run tests with `npm test`
- Check TypeScript with `npx tsc --noEmit`
- Review architecture in `PROJECT_SUMMARY.md`

### For Stakeholders
- Test spatial interface responsiveness
- Experience real-time parameter updates
- Verify mobile compatibility
- Evaluate for restaurant deployment

### For Production
- Review `DEPLOYMENT.md` for full setup
- Configure custom domain
- Set up monitoring and analytics
- Plan restaurant pilot program

---

**🎵 Ready to create ambient music! 🎵**

The spatial interface translates your 3D parameter inputs into AI-generated ambient music perfect for restaurant and café environments.