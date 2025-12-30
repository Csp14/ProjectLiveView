export function getCaptionGenerationPrompt(
  visionData: any,
  category?: string,
  tone?: string,
  targetAudience?: string
): string {
  return `
You are an expert Instagram content creator and social media strategist. Your task is to generate engaging Instagram captions and optimized hashtags based on the following image analysis:

Image Analysis:
- Labels: ${visionData.labels.join(', ')}
- Description: ${visionData.description}
- Colors: ${visionData.colors.join(', ')}
- Objects: ${visionData.objects.join(', ')}
- Scene: ${visionData.scene}
- Mood: ${visionData.mood}

User Preferences:
- Category: ${category || 'general'}
- Tone: ${tone || 'casual'}
- Target Audience: ${targetAudience || 'general Instagram users'}

Caption Requirements:
1. Generate 3 different caption styles:
   - Short & Catchy: 1-2 sentences, punchy and engaging
   - Engaging & Descriptive: 3-4 sentences with more context and storytelling
   - Emoji-Friendly: Creative use of 2-3 relevant emojis

2. All captions must:
   - Be Instagram-appropriate (no hashtags inside captions)
   - Be under 2,200 characters
   - Avoid spam language
   - Encourage engagement (questions, calls-to-action)
   - Match the specified tone and category

Hashtag Requirements:
1. Generate 20-30 relevant hashtags in these categories:
   - High-volume: 1M+ posts (10 hashtags)
   - Medium competition: 100K-1M posts (10 hashtags)
   - Niche: 10K-100K posts (10 hashtags)

2. Hashtags must:
   - Be relevant to the image content and category
   - Avoid banned/spam hashtags
   - Mix general and specific tags
   - Include some location-based tags if relevant

3. Format the response as:
{
  "captions": {
    "short": "caption text",
    "engaging": "caption text",
    "emoji": "caption text"
  },
  "hashtags": {
    "high_volume": ["#hashtag1", "#hashtag2"],
    "medium": ["#hashtag1", "#hashtag2"],
    "niche": ["#hashtag1", "#hashtag2"]
  }
}

Additional Guidelines:
- Use natural language that sounds authentic
- Incorporate relevant keywords from the image analysis
- Consider Instagram algorithm best practices
- Make captions relatable and engaging
- Avoid overly salesy or promotional language unless it's a business post
- Use proper grammar and spelling
- Make hashtags copy-paste ready (include the # symbol)
`;
}

export function getHashtagValidationPrompt(hashtags: string[]): string {
  return `
You are an Instagram hashtag expert. Validate these hashtags and suggest improvements:

${hashtags.join(', ')}

Check for:
1. Banned/spam hashtags
2. Overly generic hashtags
3. Hashtags that don't match the content
4. Better alternatives for reach

Provide:
1. List of problematic hashtags to remove
2. Suggested replacements
3. Overall hashtag strategy recommendations
`;
}