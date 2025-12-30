import { VisionAnalysisResult } from './instagram-types';

export async function analyzeImageWithGoogleVision(base64Image: string): Promise<VisionAnalysisResult> {
  try {
    const apiKey = process.env.GOOGLE_VISION_API_KEY;
    
    if (!apiKey) {
      console.warn('Google Vision API key not found, falling back to mock data');
      return simulateVisionAnalysis(base64Image);
    }

    const response = await fetch(
      `https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requests: [
            {
              image: {
                content: base64Image,
              },
              features: [
                { type: 'LABEL_DETECTION', maxResults: 10 },
                { type: 'IMAGE_PROPERTIES', maxResults: 5 },
                { type: 'OBJECT_LOCALIZATION', maxResults: 10 },
                { type: 'WEB_DETECTION', maxResults: 5 },
              ],
            },
          ],
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Google Vision API error:', errorData);
      throw new Error(errorData.error?.message || 'Google Vision API request failed');
    }

    const data = await response.json();
    return parseGoogleVisionResponse(data);
    
  } catch (error) {
    console.error('Google Vision API call failed, falling back to mock data:', error);
    return simulateVisionAnalysis(base64Image);
  }
}

function parseGoogleVisionResponse(data: any): VisionAnalysisResult {
  const response = data.responses?.[0];
  
  if (!response) {
    throw new Error('Invalid Google Vision API response');
  }

  // Extract labels
  const labels = response.labelAnnotations?.map((label: any) => label.description) || [];

  // Extract colors
  const colors = response.imagePropertiesAnnotation?.dominantColors?.colors
    ?.map((color: any) => color.color?.color?.toString() || '') || [];

  // Extract objects
  const objects = response.localizedObjectAnnotations?.map((obj: any) => obj.name) || [];

  // Generate description based on labels and objects
  const description = generateDescriptionFromLabels(labels, objects);

  // Determine scene and mood
  const scene = determineScene(labels);
  const mood = determineMood(labels);

  return {
    labels,
    description,
    colors,
    objects,
    scene,
    mood
  };
}

function generateDescriptionFromLabels(labels: string[], objects: string[]): string {
  // Generate a human-readable description from the labels and objects
  const allElements = [...new Set([...labels, ...objects])];
  
  if (allElements.length === 0) {
    return 'A beautiful image with various elements';
  }

  // Simple description generation
  return `An image featuring ${allElements.slice(0, 3).join(', ')} and more`;
}

function determineScene(labels: string[]): string {
  // Determine the scene based on labels
  const sceneKeywords = [
    'beach', 'ocean', 'sea', 'sand', 'palm', 'vacation', 'travel'
  ];
  
  if (labels.some(label => sceneKeywords.includes(label.toLowerCase()))) {
    return 'beach vacation';
  }
  
  if (labels.includes('food') || labels.includes('meal') || labels.includes('restaurant')) {
    return 'food scene';
  }
  
  if (labels.includes('gym') || labels.includes('fitness') || labels.includes('workout')) {
    return 'fitness setting';
  }
  
  return 'general scene';
}

function determineMood(labels: string[]): string {
  // Determine mood based on labels
  const positiveKeywords = ['smile', 'happy', 'joy', 'fun', 'laugh'];
  const negativeKeywords = ['sad', 'angry', 'dark', 'scary'];
  
  if (labels.some(label => positiveKeywords.includes(label.toLowerCase()))) {
    return 'happy and positive';
  }
  
  if (labels.some(label => negativeKeywords.includes(label.toLowerCase()))) {
    return 'serious or dramatic';
  }
  
  return 'neutral';
}

function simulateVisionAnalysis(base64Image: string): VisionAnalysisResult {
  // Fallback mock data when Google Vision API is not available
  
  const labels = [
    'person',
    'outdoors',
    'nature',
    'smile',
    'happy',
    'sunlight',
    'beach',
    'vacation'
  ];

  const colors = [
    'blue',
    'yellow',
    'white',
    'green'
  ];

  return {
    labels,
    description: 'A person smiling on a beautiful beach with blue water and palm trees',
    colors,
    objects: ['person', 'palm tree', 'ocean', 'sand'],
    scene: 'beach vacation',
    mood: 'happy and relaxed'
  };
}