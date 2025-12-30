import { CaptionGenerationInput } from './instagram-types';
import { getCaptionGenerationPrompt } from './prompts';

export async function generateCaptionsAndHashtags(input: CaptionGenerationInput) {
  const { visionData, category, tone, targetAudience } = input;
  
  try {
    // In a real implementation, this would call Claude or another AI API
    // For now, we'll use our mock AI service
    const aiResponse = await callMockAIService(visionData, category, tone, targetAudience);
    
    return {
      captions: aiResponse.captions,
      hashtags: aiResponse.hashtags
    };
  } catch (error) {
    console.error('AI caption generation failed, falling back to mock data:', error);
    // Fallback to mock data if AI call fails
    const captions = generateMockCaptions(visionData, category, tone);
    const hashtags = generateMockHashtags(visionData, category);
    
    return { captions, hashtags };
  }
}

async function callMockAIService(
  visionData: any,
  category?: string,
  tone?: string,
  targetAudience?: string
) {
  // This simulates what a real AI API call would return
  // In production, this would call Claude 3.5 Sonnet or similar
  
  const prompt = getCaptionGenerationPrompt(visionData, category, tone, targetAudience);
  
  // Simulate AI response based on the prompt
  return generateAIResponse(visionData, category, tone);
}

function generateAIResponse(
  visionData: any,
  category?: string,
  tone?: string
) {
  // This function simulates what an AI API would return
  // In production, this would be replaced with actual API calls to Claude or similar
  
  const captions = generateEnhancedCaptions(visionData, category, tone);
  const hashtags = generateEnhancedHashtags(visionData, category);
  
  return { captions, hashtags };
}

function generateEnhancedCaptions(
  visionData: any,
  category?: string,
  tone?: string
) {
  // Generate more sophisticated captions that simulate AI output
  
  const shortCaption = generateEnhancedShortCaption(visionData, category, tone);
  const engagingCaption = generateEnhancedEngagingCaption(visionData, category, tone);
  const emojiCaption = generateEnhancedEmojiCaption(visionData, category, tone);
  
  return {
    short: shortCaption,
    engaging: engagingCaption,
    emoji: emojiCaption,
  };
}

function generateEnhancedShortCaption(
  visionData: any,
  category?: string,
  tone?: string
): string {
  // Generate a more sophisticated short caption
  const emojis = getRelevantEmojis(visionData, category);
  
  if (category === 'travel' || visionData.scene.includes('beach')) {
    return `🌊 Beach days = best days! ${emojis[0]} Sun, sand, and endless summer vibes.`;
  }
  
  if (category === 'food') {
    return `🍽️ Food that tastes as good as it looks! ${emojis[0]} Chef's kiss perfection.`;
  }
  
  if (category === 'fitness') {
    return `💪 Stronger every day! ${emojis[0]} Progress > perfection.`;
  }
  
  if (category === 'fashion') {
    return `👗 Style is a way to say who you are without speaking. ${emojis[0]} Outfit details in stories!`;
  }
  
  // Default enhanced short caption
  return `✨ Making memories one moment at a time! ${emojis[0]} Life's too short for boring days.`;
}

function generateEnhancedEngagingCaption(
  visionData: any,
  category?: string,
  tone?: string
): string {
  // Generate a more engaging, story-driven caption
  
  if (category === 'travel' || visionData.scene.includes('beach')) {
    return `There's something truly magical about standing where the ocean meets the sky. The sound of waves, the warmth of golden sand, the salty breeze - it's nature's way of reminding us to slow down and breathe. This beach getaway was the reset my soul needed. Where's your favorite place to unwind and recharge?`;
  }
  
  if (category === 'food') {
    return `They say we eat with our eyes first, and this dish is a masterpiece that proves it. From the vibrant colors to the artful presentation, every detail tells a story of passion and craftsmanship. But the real magic? That first bite where flavors dance on your palate in perfect harmony. Food has this incredible power to transport us, to create memories, to bring people together. What's a dish that always brings a smile to your face?`;
  }
  
  if (category === 'fitness') {
    return `Fitness isn't about having the perfect body; it's about building a strong mind, a resilient spirit, and a body that can keep up with your dreams. Every drop of sweat is a step toward becoming the best version of yourself. Some days are harder than others, but showing up - that's where the real transformation happens. What's your favorite way to move your body and feel alive?`;
  }
  
  if (category === 'fashion') {
    return `Fashion is more than just clothing; it's a form of self-expression, a way to tell your story without words. This outfit represents my current mood - confident, creative, and ready to take on the world. The right pieces can boost your confidence and make you feel unstoppable. What's your go-to outfit when you want to feel your best?`;
  }
  
  // Default enhanced engaging caption
  return `Life is made up of these small, beautiful moments that often go unnoticed in our busy lives. A quiet morning with coffee, a walk through nature's beauty, laughter shared with loved ones - these are the threads that weave the tapestry of a life well-lived. In a world that's always rushing, I'm learning to savor the simple joys. What's a small moment that brought you happiness recently?`;
}

function generateEnhancedEmojiCaption(
  visionData: any,
  category?: string,
  tone?: string
): string {
  // Generate a caption with more creative emoji usage
  const emojis = getRelevantEmojis(visionData, category);
  
  if (category === 'travel' || visionData.scene.includes('beach')) {
    return `🌊☀️🏖️ Salt in the air, sand in my hair... beach therapy at its finest! 🌴🍹🌅 When life gets hectic, there's nothing like ocean waves to reset your soul.`;
  }
  
  if (category === 'food') {
    return `🍽️👌🔥 This culinary masterpiece deserves all the applause! 🎭🍴💫 From presentation to taste, it's a symphony of flavors that dance on your palate.`;
  }
  
  if (category === 'fitness') {
    return `💪🔥🏋️‍♀️ Sweat now, shine later! 🚀💦💯 Every workout is a step closer to my goals. What's your fitness motivation today?`;
  }
  
  if (category === 'fashion') {
    return `👗✨💃 Fashion is my superpower! 🌟👠💄 This outfit makes me feel confident, creative, and ready to conquer the day.`;
  }
  
  // Default enhanced emoji caption
  return `🌟😊💖 Living life with gratitude and joy! 🌈✨🌸 Every day is a gift, and I'm making the most of this beautiful journey.`;
}

function generateMockCaptions(
  visionData: any,
  category?: string,
  tone?: string
) {
  // Generate different caption styles based on the input
  
  const shortCaption = generateShortCaption(visionData, category, tone);
  const engagingCaption = generateEngagingCaption(visionData, category, tone);
  const emojiCaption = generateEmojiCaption(visionData, category, tone);
  
  return {
    short: shortCaption,
    engaging: engagingCaption,
    emoji: emojiCaption,
  };
}

function generateShortCaption(
  visionData: any,
  category?: string,
  tone?: string
): string {
  // Generate a short, catchy caption
  const emojis = getRelevantEmojis(visionData, category);
  
  if (category === 'travel' || visionData.scene.includes('beach')) {
    return `Beach vibes only! ${emojis[0]} Soaking up the sun and good times.`;
  }
  
  if (category === 'food') {
    return `Foodie heaven! ${emojis[0]} This dish is a masterpiece.`;
  }
  
  if (category === 'fitness') {
    return `Sweat now, shine later! ${emojis[0]} No excuses, just results.`;
  }
  
  // Default short caption
  return `Living my best life! ${emojis[0]} Every moment is a blessing.`;
}

function generateEngagingCaption(
  visionData: any,
  category?: string,
  tone?: string
): string {
  // Generate a more descriptive, engaging caption
  
  if (category === 'travel' || visionData.scene.includes('beach')) {
    return `There's something magical about the sound of waves crashing, the warmth of the sun on your skin, and the feeling of sand between your toes. This beach getaway was exactly what my soul needed. Where should I travel next?`;
  }
  
  if (category === 'food') {
    return `They say food is the universal language of love, and this dish speaks volumes. From the first bite to the last, it's a symphony of flavors that dance on your palate. What's your favorite cuisine? I'm always looking for new culinary adventures!`;
  }
  
  if (category === 'fitness') {
    return `Fitness isn't about being better than someone else, it's about being better than you were yesterday. Every drop of sweat, every sore muscle, every early morning workout - it's all worth it when you see the progress. What's your favorite way to stay active?`;
  }
  
  // Default engaging caption
  return `Life is made up of small, beautiful moments like this one. Whether it's a quiet morning with coffee, a walk in nature, or time spent with loved ones, these are the moments that truly matter. What's your favorite simple pleasure?`;
}

function generateEmojiCaption(
  visionData: any,
  category?: string,
  tone?: string
): string {
  // Generate a caption with creative emoji usage
  const emojis = getRelevantEmojis(visionData, category);
  
  if (category === 'travel' || visionData.scene.includes('beach')) {
    return `🌊☀️🏖️ Beach therapy is the best therapy! 🌴🍹 When life gets stressful, there's nothing like ocean breezes and golden sunsets to reset your soul.`;
  }
  
  if (category === 'food') {
    return `🍽️👌🔥 This meal deserves a standing ovation! 🎭🍴 From presentation to taste, it's a 10/10 culinary experience.`;
  }
  
  if (category === 'fitness') {
    return `💪🔥🏋️ No pain, no gain! 🚀💦 Every workout brings me one step closer to my goals. What's your fitness motivation?`;
  }
  
  // Default emoji caption
  return `🌟😊💖 Living life with gratitude and joy! 🌈✨ Every day is a gift, and I'm making the most of it.`;
}

function generateEnhancedHashtags(
  visionData: any,
  category?: string
) {
  // Generate more sophisticated hashtags based on category and vision data
  
  const baseHashtags = [
    '#instagram',
    '#photo',
    '#picture',
    '#instagood',
    '#picoftheday',
    '#instadaily',
    '#picoftheday',
    '#photography',
    '#beautiful',
    '#amazing'
  ];
  
  let categoryHashtags: string[] = [];
  let nicheHashtags: string[] = [];
  
  if (category === 'travel' || visionData.scene.includes('beach')) {
    categoryHashtags = [
      '#travel',
      '#beach',
      '#vacation',
      '#wanderlust',
      '#travelgram',
      '#beachlife',
      '#ocean',
      '#sunset',
      '#paradise',
      '#holiday',
      '#travelphotography',
      '#beachvibes',
      '#islandlife',
      '#summer',
      '#travelmore'
    ];
    
    nicheHashtags = [
      '#beachlover',
      '#oceanview',
      '#tropicalvibes',
      '#saltlife',
      '#beachdays',
      '#traveladdict',
      '#wanderer',
      '#beachbum',
      '#islandhopping',
      '#sunsetlover'
    ];
  } else if (category === 'food') {
    categoryHashtags = [
      '#food',
      '#foodie',
      '#delicious',
      '#instafood',
      '#foodphotography',
      '#yummy',
      '#eat',
      '#foodblogger',
      '#foodstagram',
      '#homemade',
      '#foodlover',
      '#foodgasm',
      '#foodporn',
      '#instafood',
      '#foodart'
    ];
    
    nicheHashtags = [
      '#foodphotography',
      '#foodstagram',
      '#foodblogger',
      '#foodieadventures',
      '#foodpic',
      '#foodstyle',
      '#foodgram',
      '#foodshot',
      '#foodphotographer',
      '#foodlovers'
    ];
  } else if (category === 'fitness') {
    categoryHashtags = [
      '#fitness',
      '#gym',
      '#workout',
      '#fit',
      '#fitnessmotivation',
      '#health',
      '#training',
      '#fitlife',
      '#exercise',
      '#strong',
      '#fitnessjourney',
      '#gymlife',
      '#fitnessaddict',
      '#workoutmotivation',
      '#fitnessgoals'
    ];
    
    nicheHashtags = [
      '#fitnessmodel',
      '#fitnesscoach',
      '#fitnesslifestyle',
      '#fitnessinspiration',
      '#fitnessmotivation',
      '#fitnesscommunity',
      '#fitnessjourney',
      '#fitnessprogress',
      '#fitnessresults',
      '#fitnesssuccess'
    ];
  } else if (category === 'fashion') {
    categoryHashtags = [
      '#fashion',
      '#style',
      '#outfit',
      '#fashionblogger',
      '#instastyle',
      '#fashionista',
      '#streetstyle',
      '#fashiongram',
      '#fashiondaily',
      '#fashioninspo',
      '#fashionlover',
      '#fashionaddict',
      '#fashionpost',
      '#fashiontrends',
      '#fashionweek'
    ];
    
    nicheHashtags = [
      '#fashionphotography',
      '#fashionstyle',
      '#fashiongram',
      '#fashionblog',
      '#fashioninspiration',
      '#fashionmodel',
      '#fashiondesign',
      '#fashionart',
      '#fashionphoto',
      '#fashioncapture'
    ];
  } else {
    // Default lifestyle hashtags
    categoryHashtags = [
      '#lifestyle',
      '#happy',
      '#life',
      '#love',
      '#beautiful',
      '#photography',
      '#smile',
      '#fun',
      '#amazing',
      '#best',
      '#lifestyleblogger',
      '#lifestylephotography',
      '#lifestyleinspo',
      '#lifestylegram',
      '#lifestylephoto'
    ];
    
    nicheHashtags = [
      '#lifestyleblog',
      '#lifestylecapture',
      '#lifestyleimage',
      '#lifestylepic',
      '#lifestyleshot',
      '#lifestylephotographer',
      '#lifestylepost',
      '#lifestylestyle',
      '#lifestyletrends',
      '#lifestylevibes'
    ];
  }
  
  // Add some vision-based hashtags
  const visionHashtags = generateVisionBasedHashtags(visionData);
  
  // Combine all hashtags
  const allHashtags = [...baseHashtags, ...categoryHashtags, ...nicheHashtags, ...visionHashtags];
  
  // Remove duplicates and limit to reasonable counts
  const uniqueHashtags = [...new Set(allHashtags)];
  
  // Split into categories based on our knowledge of Instagram hashtag popularity
  const highVolume = uniqueHashtags.slice(0, 10);
  const medium = uniqueHashtags.slice(10, 20);
  const niche = uniqueHashtags.slice(20, 30);
  
  return {
    high_volume: highVolume,
    medium: medium,
    niche: niche,
  };
}

function generateVisionBasedHashtags(visionData: any): string[] {
  // Generate hashtags based on the vision analysis
  const hashtags: string[] = [];
  
  // Add hashtags based on labels
  visionData.labels.forEach((label: string) => {
    const hashtag = `#${label.replace(/\s+/g, '')}`;
    if (hashtag.length > 1 && hashtag.length < 30) {
      hashtags.push(hashtag);
    }
  });
  
  // Add hashtags based on colors
  visionData.colors.forEach((color: string) => {
    const colorHashtag = `#${color}`;
    if (colorHashtag.length > 1 && colorHashtag.length < 30) {
      hashtags.push(colorHashtag);
    }
  });
  
  // Add hashtags based on objects
  visionData.objects.forEach((object: string) => {
    const objectHashtag = `#${object.replace(/\s+/g, '')}`;
    if (objectHashtag.length > 1 && objectHashtag.length < 30) {
      hashtags.push(objectHashtag);
    }
  });
  
  return hashtags.slice(0, 5); // Limit to 5 vision-based hashtags
}

function getRelevantEmojis(visionData: any, category?: string): string[] {
  // Return relevant emojis based on the image content and category
  
  if (category === 'travel' || visionData.scene.includes('beach')) {
    return ['🌊', '☀️', '🏖️', '🌴', '🍹'];
  }
  
  if (category === 'food') {
    return ['🍽️', '👌', '🔥', '🍕', '🍣'];
  }
  
  if (category === 'fitness') {
    return ['💪', '🏋️', '🔥', '💦', '🚀'];
  }
  
  // Default emojis
  return ['🌟', '😊', '✨', '💖', '🌈'];
}