import { NextRequest, NextResponse } from 'next/server';
import { InstagramCaptionRequest, InstagramCaptionResponse } from '@/app/lib/instagram-types';
import { generateCaptionsAndHashtags } from '@/app/lib/instagram-utils';
import { analyzeImageWithGoogleVision } from '@/app/lib/vision-service';

export async function POST(request: NextRequest) {
  try {
    const body: InstagramCaptionRequest = await request.json();
    const { image, category, tone, targetAudience } = body;

    // Validate input
    if (!image) {
      return NextResponse.json(
        { error: 'No image provided' },
        { status: 400 }
      );
    }

    // Remove base64 prefix if present
    const base64Image = image.startsWith('data:image/') 
      ? image.split(',')[1] 
      : image;

    if (!base64Image) {
      return NextResponse.json(
        { error: 'Invalid image format' },
        { status: 400 }
      );
    }

    // Analyze image with Google Vision API
    const visionResult = await analyzeImageWithGoogleVision(base64Image);

    // Generate captions and hashtags
    const result = await generateCaptionsAndHashtags({
      visionData: visionResult,
      category,
      tone,
      targetAudience,
    });

    const response: InstagramCaptionResponse = {
      labels: visionResult.labels,
      description: visionResult.description,
      colors: visionResult.colors,
      captions: result.captions,
      hashtags: result.hashtags,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Vision analysis error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}