# Atmos Web MVP

AI-powered spatial ambient music generation for restaurants and cafés. Web version of the Atmos platform optimized for Vercel deployment.

## Features

- **Spatial 3D Interface**: XY pad for Energy/Sophistication + Social Density slider
- **Real-time Audio Generation**: Integration with Mubert API for AI music generation
- **Demo Mode**: Mock audio with visual feedback for development and testing
- **Cross-browser Compatible**: Optimized for Chrome, Safari, Firefox
- **Progressive Web App**: Mobile-friendly with offline capabilities
- **Sophisticated Crossfading**: Seamless track transitions

## Quick Start

### Demo Mode (Immediate Testing)

```bash
# Clone and install
git clone <repository>
cd atmos-web-mvp
npm install

# Start in demo mode (default)
npm run dev
```

Visit `http://localhost:3000` - Demo mode is active by default with mock audio.

### Production Mode (Real Mubert Integration)

1. **Get Mubert API credentials** from [Mubert.com](https://mubert.com)
2. **Configure environment variables**:

```bash
# Copy environment template
cp .env.example .env.local

# Edit .env.local
DEMO_MODE=false
MUBERT_CUSTOMER_ID=your_customer_id
MUBERT_ACCESS_TOKEN=your_access_token
```

3. **Deploy to Vercel**:

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy with environment variables
vercel --env DEMO_MODE=false --env MUBERT_CUSTOMER_ID=xxx --env MUBERT_ACCESS_TOKEN=xxx
```

## Environment Variables

### Core Configuration

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `DEMO_MODE` | Use mock audio (`true`) or real API (`false`) | `true` | No |
| `MUBERT_BASE_URL` | Mubert API endpoint | `https://music-api.mubert.com/api/v3` | No |
| `MUBERT_CUSTOMER_ID` | Your Mubert customer ID | - | Yes (production) |
| `MUBERT_ACCESS_TOKEN` | Your Mubert API token | - | Yes (production) |

### Vercel Environment Setup

In your Vercel dashboard:

1. Go to Project Settings → Environment Variables
2. Add the required variables:
   - `DEMO_MODE`: `false` (for production)
   - `MUBERT_CUSTOMER_ID`: Your customer ID
   - `MUBERT_ACCESS_TOKEN`: Your access token

## Development

### Project Structure

```
atmos-web-mvp/
├── src/
│   ├── app/                    # Next.js app router
│   ├── components/             # UI components
│   │   ├── XYPad.tsx          # Energy/Sophistication control
│   │   ├── SocialDensitySlider.tsx
│   │   ├── AtmosController.tsx # Main interface
│   │   └── ...
│   ├── services/              # Audio engine & providers
│   │   ├── webAudioEngine.ts  # Core audio management
│   │   ├── mubertProvider.ts  # Mubert API integration
│   │   └── demoProvider.ts    # Mock audio for demo mode
│   ├── store/                 # State management (Zustand)
│   ├── types/                 # TypeScript definitions
│   └── config/                # Environment configuration
├── vercel.json               # Vercel deployment config
└── package.json
```

### Key Components

**AtmosController**: Main interface component
- Integrates XY pad, slider, and playback controls
- Manages audio engine lifecycle
- Handles real-time parameter updates

**WebAudioEngine**: Browser audio management
- HTML5 Audio API integration
- Sophisticated crossfading between tracks
- Queue management and buffering
- Fallback handling for browser compatibility

**MubertProvider**: Real API integration
- Converts spatial parameters to music prompts
- Handles API authentication and rate limiting
- Error handling and retry logic

**DemoProvider**: Development/testing mode
- Mock audio generation with parameter matching
- Visual feedback without API calls
- Instant switching between demo tracks

### Available Scripts

```bash
npm run dev          # Development server
npm run build        # Production build
npm run start        # Production server
npm run lint         # ESLint checking
npm run test         # Jest testing
npm run test:watch   # Watch mode testing
```

## Deployment

### Vercel (Recommended)

```bash
# One-time setup
npm install -g vercel
vercel login

# Deploy
vercel

# Production deployment with environment variables
vercel --prod --env DEMO_MODE=false --env MUBERT_CUSTOMER_ID=xxx --env MUBERT_ACCESS_TOKEN=xxx
```

### Other Platforms

**Netlify**:
```bash
npm run build
# Upload .next/ directory
```

**Self-hosted**:
```bash
npm run build
npm start
# Runs on port 3000
```

## Browser Compatibility

| Browser | Version | Status | Notes |
|---------|---------|--------|-------|
| Chrome | 80+ | ✅ Full | Best performance |
| Safari | 13+ | ✅ Full | iOS Safari supported |
| Firefox | 75+ | ✅ Full | Good performance |
| Edge | 80+ | ✅ Full | Chromium-based |

### Mobile Support

- **iOS Safari**: Full PWA support, add to home screen
- **Android Chrome**: Full PWA support, installable
- **Touch interfaces**: Optimized touch targets and gestures

## Demo vs Production Mode

### Demo Mode (`DEMO_MODE=true`)
- ✅ **Immediate testing** - No API keys required
- ✅ **Visual feedback** - See parameter changes instantly
- ✅ **Safe deployment** - No external API calls
- ❌ **Mock audio only** - Generated tones, not real music
- ❌ **Limited variety** - Pre-defined track mappings

### Production Mode (`DEMO_MODE=false`)
- ✅ **Real AI music** - Actual Mubert-generated tracks
- ✅ **Infinite variety** - Unique tracks for each parameter set
- ✅ **Commercial quality** - Professional ambient music
- ❌ **API dependency** - Requires Mubert credentials
- ❌ **Rate limits** - Subject to API quotas

## Architecture

### Audio Pipeline

```
User Interface → Parameter Processing → Prompt Generation
                                      ↓
Web Audio Engine ← Audio Processing ← Mubert API/Demo
                                      ↓
Browser Audio Output → Restaurant Audio System
```

### State Management

- **Zustand** for reactive state management
- **Real-time parameter updates** with debounced API calls
- **Audio engine integration** via subscription pattern
- **Error boundaries** for graceful failure handling

## Performance

### Optimization Features

- **Lazy loading** - Components loaded on demand
- **Audio pre-buffering** - Smooth track transitions
- **Parameter debouncing** - Efficient API usage
- **Progressive enhancement** - Works without JavaScript
- **Service Worker** - Offline functionality (coming soon)

### Monitoring

Built-in performance monitoring:
- Audio engine uptime tracking
- Queue depth and buffer status
- Error logging and reporting
- Browser compatibility detection

## Troubleshooting

### Common Issues

**Audio not playing**:
- Check browser autoplay policy
- Ensure user interaction before playback
- Verify audio element permissions

**API errors in production mode**:
- Verify Mubert credentials
- Check API rate limits
- Review network connectivity

**Performance issues**:
- Reduce queue buffer size
- Disable visual effects on low-end devices
- Check browser console for errors

### Debug Mode

Add `?debug=true` to URL for detailed logging:
- Audio engine state changes
- Parameter update timeline
- API request/response details
- Browser capability detection

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

### Development Guidelines

- **TypeScript strict mode** - All code must be typed
- **ESLint + Prettier** - Consistent code formatting
- **Component testing** - Jest + React Testing Library
- **Accessibility** - WCAG 2.1 AA compliance
- **Performance** - Core Web Vitals optimization

## License

MIT License - see LICENSE file for details.

---

## Quick Links

- 🚀 **Demo**: [Live Demo](https://atmos-web-mvp.vercel.app)
- 📚 **API Docs**: [Mubert API](https://mubert.com/api)
- 🛠️ **Issues**: [GitHub Issues](https://github.com/your-org/atmos-web-mvp/issues)
- 💬 **Support**: [Discord Community](https://discord.gg/atmos)