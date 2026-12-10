/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextRequest, NextResponse } from 'next/server';
import { ReplyGenerationValidation } from '@/utils/replyGenerationValidation';
import { previewToContext, createPreviewMapper } from '@/lib/seeding/harness/adapters';
import { collectThread } from '@/lib/seeding/harness/runThread';
import { loadPersonaCards, resolveClientFactory } from '@/lib/seeding/harness/server';
import { MOODS, type Mood } from '@/lib/seeding/harness/types';

export const runtime = 'nodejs';
export const maxDuration = 120;

// POST - Generate a single reply for a preview discussion (planned + critiqued by the seeding harness)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = ReplyGenerationValidation.validateRequest(body);
    const discussion = validated.discussionData;

    const personas = await loadPersonaCards(validated.activePersonas);
    if (!personas.length) {
      throw new Error('No seed user configurations found. Please create seed users first.');
    }

    // Same rule as before: one reply per persona in a discussion.
    const replied = new Set((discussion.replies ?? []).flatMap((r) => [r.authorId, r.authorName].filter(Boolean) as string[]));
    const available = personas.filter((p) => !replied.has(p.userId) && !replied.has(p.username));
    if (!available.length) {
      throw new Error('All available users have already replied to this discussion. Please delete some replies first or use fewer users.');
    }

    // Legacy clients send the key in the body; no server-side key fallback on this unauthenticated route.
    const factory = await resolveClientFactory(validated.aiConfig, { allowServerKey: false });
    const mood = (MOODS as string[]).includes(validated.selectedMood) ? (validated.selectedMood as Mood) : 'supportive';

    const result = await collectThread({
      context: previewToContext({
        transformedTitle: discussion.transformedTitle,
        content: discussion.content,
        transformedContent: (body.discussionData as { transformedContent?: string })?.transformedContent,
        createdAt: discussion.createdAt,
        replies: discussion.replies as never,
      }),
      personas: available,
      count: 1,
      // Legacy callers re-time replies client-side, so nesting could put a child before its parent.
      maxDepth: 1,
      forceMood: mood,
      createClient: factory.createClient,
      concurrency: 1,
      temperature: validated.aiConfig.temperature,
      signal: request.signal,
    });

    if (result.error) throw new Error(result.error);
    const reply = result.replies[0];
    if (!reply) throw new Error(result.failures[0]?.error || 'The model did not produce an acceptable reply. Try again.');

    return NextResponse.json({
      success: true,
      data: createPreviewMapper()(reply),
      summary: result.summary,
      message: 'Successfully generated AI reply',
    });
  } catch (error) {
    console.error('Error generating reply:', error);
    const message = (error as Error).message;
    const statusCode = /required|Invalid|not found|already replied|No seed user|No OpenRouter API key|personas/i.test(message) ? 400 : 500;
    return NextResponse.json({ success: false, error: 'Failed to generate reply: ' + message }, { status: statusCode });
  }
}
