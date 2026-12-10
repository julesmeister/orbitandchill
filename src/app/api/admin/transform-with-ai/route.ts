import { NextRequest, NextResponse } from 'next/server';
import { getAllSeedUserConfigs, saveSeedingBatch, updateSeedingBatch } from '@/db/services/seedUserService';
import { buildPersonaCard } from '@/lib/seeding/harness/personas';
import { resolveClientFactory } from '@/lib/seeding/harness/server';
import { transformPost } from '@/lib/seeding/harness/transformPost';

export const runtime = 'nodejs';
export const maxDuration = 180;

// POST - Transform parsed content with AI
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { parsedContent, aiConfig, generationSettings } = body;
    
    if (!parsedContent || !Array.isArray(parsedContent)) {
      return NextResponse.json(
        { success: false, error: 'Parsed content array is required' },
        { status: 400 }
      );
    }
    
    if (!aiConfig || !aiConfig.provider || !aiConfig.apiKey) {
      return NextResponse.json(
        { success: false, error: 'AI configuration with provider and API key is required' },
        { status: 400 }
      );
    }
    
    // Get available seed users
    const seedConfigs = await getAllSeedUserConfigs();
    if (seedConfigs.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No seed user configurations found. Please create seed users first.' },
        { status: 400 }
      );
    }
    
    // Create a new seeding batch to track this operation
    const batchId = `batch_${Date.now()}_${Math.random().toString(36).substring(2)}`;
    const seedingBatch = {
      id: batchId,
      sourceType: 'pasted_content',
      sourceContent: JSON.stringify(parsedContent),
      processedContent: '',
      status: 'processing' as const,
      discussionsCreated: 0,
      repliesCreated: 0,
      votesCreated: 0,
      errors: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await saveSeedingBatch(seedingBatch);
    
    try {
      // Call the actual AI API based on provider
      const transformedContent = (aiConfig.provider === 'deepseek' || aiConfig.provider === 'openrouter') 
        ? await transformWithAI(parsedContent, seedConfigs, generationSettings, aiConfig, request.signal)
        : await simulateAITransformation(parsedContent, seedConfigs, generationSettings);
      
      // Check if transformedContent is an array (success case)
      if (Array.isArray(transformedContent)) {
        // Update batch status to completed
        const totalReplies = transformedContent.reduce((sum: any, item: any) => sum + (item.actualReplyCount || 0), 0);
        await updateSeedingBatch(batchId, {
          status: 'completed',
          processedContent: JSON.stringify(transformedContent),
          discussionsCreated: transformedContent.length,
          repliesCreated: totalReplies,
          votesCreated: transformedContent.length * 15 + totalReplies * 5 // Estimated votes
        });
        
        return NextResponse.json({
          success: true,
          batchId,
          data: transformedContent,
          summary: {
            discussionsCreated: transformedContent.length,
            totalReplies: transformedContent.reduce((sum: any, item: any) => sum + (item.actualReplyCount || 0), 0),
            mainAuthor: (transformedContent[0] as any)?.assignedAuthor,
            category: (transformedContent[0] as any)?.category,
            replyAuthors: (transformedContent[0] as any)?.replies?.map((r: any) => r.authorName) || []
          },
          message: `Successfully created ${transformedContent.length} discussion(s) with ${(transformedContent[0] as any)?.actualReplyCount || 0} replies`
        });
      } else {
        // transformedContent is an error response, return it directly
        return transformedContent;
      }
    } catch (aiError) {
      // Update batch status to failed
      await updateSeedingBatch(batchId, {
        status: 'failed',
        errors: [(aiError as Error).message]
      });
      throw aiError;
    }
  } catch (error) {
    console.error('Error transforming content with AI:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to transform content with AI: ' + (error as Error).message },
      { status: 500 }
    );
  }
}

// AI transformation through the seeding harness (validated JSON, model fallback chain, author voice)
async function transformWithAI(parsedContent: any[], seedConfigs: any[], generationSettings: any, aiConfig: any, signal?: AbortSignal) {
  if (parsedContent.length === 0) return [];
  const originalPost = parsedContent[0]; // Pasted content is processed as one block
  const source = originalPost.originalContent || originalPost.fullContent || '';
  if (!source.trim()) throw new Error('No content provided to transform');

  const assignedUser = seedConfigs[Math.floor(Math.random() * seedConfigs.length)];
  const author = buildPersonaCard(assignedUser);
  const factory = await resolveClientFactory(aiConfig, { allowServerKey: false });
  const client = factory.createClient(() => {});

  const { post, model } = await transformPost({
    source,
    sourceTitle: originalPost.originalTitle,
    suggestedCategory: originalPost.suggestedCategory,
    suggestedTags: originalPost.suggestedTags,
    author,
    client,
    signal,
  });

  return [{
    originalContent: source,
    originalTitle: originalPost.originalTitle,
    transformedTitle: post.title,
    transformedContent: post.content,
    category: post.category,
    tags: post.tags,
    assignedAuthor: assignedUser.username || assignedUser.userId.replace('seed_user_', ''),
    assignedAuthorId: assignedUser.userId,
    replies: [], // Replies are generated by the reply harness
    actualReplyCount: 0,
    aiProvider: aiConfig.provider,
    aiModel: model,
    summary: post.summary,
    contentLength: post.content.length,
    originalLength: source.length,
  }];
}

// Mock AI transformation function
async function simulateAITransformation(parsedContent: any[], seedConfigs: any[], generationSettings: any) {
  const categories = [
    'Natal Chart Analysis',
    'Transits & Predictions',
    'Synastry & Compatibility',
    'Chart Reading Help',
    'Learning Resources',
    'General Discussion'
  ];
  
  const astrologyTags = [
    'natal-chart', 'transits', 'retrograde', 'aspects', 'houses', 'planets',
    'sun-sign', 'moon-sign', 'rising-sign', 'mercury', 'venus', 'mars',
    'jupiter', 'saturn', 'compatibility', 'synastry', 'prediction', 'timing'
  ];
  
  const transformedContent = parsedContent.map((item, index) => {
    // Select a seed user for this discussion
    const assignedUser = seedConfigs[index % seedConfigs.length];
    
    // Generate transformed title (simulate AI rephrasing)
    const transformedTitle = generateTransformedTitle(item.originalTitle, item.suggestedCategory);
    
    // Generate transformed content (simulate AI rephrasing)
    const transformedContent = generateTransformedContent(item.originalContent, assignedUser.writingStyle);
    
    // Select category (prefer suggested or random)
    const category = item.suggestedCategory !== 'General Discussion' 
      ? item.suggestedCategory 
      : categories[Math.floor(Math.random() * categories.length)];
    
    // Generate relevant tags
    const tags = generateRelevantTags(item, category, astrologyTags);
    
    // Calculate estimated replies based on user engagement patterns and content quality
    const baseReplies = generationSettings?.repliesPerDiscussion?.min || 3;
    const maxReplies = generationSettings?.repliesPerDiscussion?.max || 25;
    const replyVariance = Math.random() * 0.5 + 0.75; // 75-125% variance
    const userEngagementMultiplier = assignedUser.replyProbability;
    
    const estimatedReplies = Math.round(
      Math.min(
        maxReplies,
        Math.max(
          baseReplies,
          (baseReplies + Math.random() * (maxReplies - baseReplies)) * 
          replyVariance * 
          userEngagementMultiplier
        )
      )
    );
    
    return {
      id: `transformed_${index + 1}`,
      originalId: item.id,
      transformedTitle,
      transformedContent,
      originalTitle: item.originalTitle,
      originalContent: item.originalContent,
      category,
      tags,
      assignedAuthorId: assignedUser.userId,
      assignedAuthor: assignedUser.username || assignedUser.userId.replace('seed_user_', '').replace(/^\w/, (c: string) => c.toUpperCase()),
      assignedAuthorUsername: assignedUser.userId.replace('seed_user_', '').replace(/^\w/, (c: string) => c.toUpperCase()),
      writingStyle: assignedUser.writingStyle,
      estimatedReplies,
      estimatedUpvotes: Math.floor(Math.random() * 50) + 10,
      aiGenerated: true,
      transformedAt: new Date().toISOString(),
      confidence: Math.random() * 0.3 + 0.7, // 70-100% confidence
      qualityScore: Math.random() * 0.4 + 0.6 // 60-100% quality
    };
  });
  
  return transformedContent;
}

function generateTransformedTitle(originalTitle: string, category: string): string {
  const titlePrefixes = {
    'Natal Chart Analysis': ['Understanding', 'Exploring', 'Diving Deep into', 'Analyzing'],
    'Transits & Predictions': ['Current', 'Upcoming', 'Navigating', 'Predicting'],
    'Synastry & Compatibility': ['Relationship', 'Compatibility', 'Love and', 'Partners and'],
    'Chart Reading Help': ['Help with', 'Need guidance on', 'Interpreting', 'Understanding'],
    'Learning Resources': ['Learning about', 'Guide to', 'Basics of', 'Introduction to'],
    'General Discussion': ['Discussion:', 'Thoughts on', 'Exploring', 'Question about']
  };
  
  const prefixes = titlePrefixes[category as keyof typeof titlePrefixes] || titlePrefixes['General Discussion'];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  
  // Clean and enhance the original title
  let cleanTitle = originalTitle
    .replace(/^(re:|fwd:|help:|question:)/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  
  if (cleanTitle.length > 80) {
    cleanTitle = cleanTitle.substring(0, 77) + '...';
  }
  
  return `${prefix} ${cleanTitle}`;
}

function generateTransformedContent(originalContent: string, writingStyle: string): string {
  const styleTransformations = {
    'professional_educational': (content: string) => 
      `From an astrological perspective, ${content.toLowerCase()}. This represents a significant opportunity for growth and understanding.`,
    
    'enthusiastic_personal': (content: string) => 
      `OMG, I can totally relate to this! ${content} Has anyone else experienced something similar? I'd love to hear your thoughts!`,
    
    'analytical_questioning': (content: string) => 
      `I've been analyzing this pattern and wondering about the statistical significance. ${content} What evidence do we have for this correlation?`,
    
    'beginner_enthusiastic': (content: string) => 
      `I'm still learning about astrology, but this is fascinating! ${content} Could someone explain this in simpler terms?`,
    
    'specialist_timing': (content: string) => 
      `Timing-wise, this is particularly interesting. ${content} The current planetary positions suggest this is an optimal period for such insights.`
  };
  
  const transformer = styleTransformations[writingStyle as keyof typeof styleTransformations];
  
  if (transformer && originalContent.length < 200) {
    return transformer(originalContent);
  }
  
  // For longer content, just add a style-appropriate introduction
  const intros = {
    'professional_educational': 'From a professional standpoint, ',
    'enthusiastic_personal': 'I absolutely love this topic! ',
    'analytical_questioning': 'Looking at this analytically, ',
    'beginner_enthusiastic': 'As someone new to astrology, ',
    'specialist_timing': 'Considering the current planetary timing, '
  };
  
  const intro = intros[writingStyle as keyof typeof intros] || '';
  
  return `${intro}${originalContent}`;
}

function generateRelevantTags(item: any, category: string, astrologyTags: string[]): string[] {
  const tags = [...item.suggestedTags];
  
  // Add category-specific tags
  if (category.includes('Natal')) tags.push('natal-chart');
  if (category.includes('Transits')) tags.push('transits');
  if (category.includes('Synastry')) tags.push('compatibility', 'synastry');
  if (category.includes('Help')) tags.push('question', 'help');
  if (category.includes('Learning')) tags.push('beginner', 'education');
  
  // Add random astrology tags based on content
  const additionalTags = astrologyTags
    .filter(tag => Math.random() < 0.3) // 30% chance for each tag
    .slice(0, 3); // Maximum 3 additional tags
  
  tags.push(...additionalTags);
  
  // Remove duplicates and limit to 5 tags
  return [...new Set(tags)].slice(0, 5);
}