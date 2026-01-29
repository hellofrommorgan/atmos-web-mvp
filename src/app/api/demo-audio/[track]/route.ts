import { NextRequest, NextResponse } from 'next/server';
import { generateMockAudioDataUrl } from '@/services/demoProvider';

// Handle GET requests for demo audio tracks
export async function GET(
  request: NextRequest,
  { params }: { params: { track: string } }
) {
  const trackId = params.track;

  try {
    // In demo mode, return a simple audio data URL
    // In production, this would serve actual audio files or redirect to CDN
    
    if (process.env.DEMO_MODE === 'true') {
      // Generate a simple audio data URL for demo purposes
      const audioData = generateMockAudioDataUrl(240); // 4 minutes
      
      return new NextResponse(audioData, {
        status: 200,
        headers: {
          'Content-Type': 'audio/wav',
          'Content-Length': audioData.length.toString(),
          'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET',
          'Access-Control-Allow-Headers': 'Content-Type, Range',
          'Accept-Ranges': 'bytes',
        },
      });
    }

    // In production mode, you would:
    // 1. Validate the track ID
    // 2. Check if the track exists in your database/storage
    // 3. Return the actual audio file or redirect to CDN URL
    // 4. Implement proper streaming with Range header support

    return NextResponse.json(
      { error: 'Track not found' },
      { status: 404 }
    );

  } catch (error) {
    console.error('Demo audio API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Handle OPTIONS requests for CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Range',
      'Access-Control-Max-Age': '3600',
    },
  });
}