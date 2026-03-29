import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAppSession } from '@/lib/auth/session';
import { batchTorrentAction } from '@/lib/app-state';

const batchActionSchema = z.object({
  action: z.enum(['pause', 'resume', 'delete', 'setCategory', 'setTags']),
  hashes: z.array(z.string()).min(1),
  deleteFiles: z.boolean().optional(),
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getAppSession();

  if (!session?.user?.id) {
    return NextResponse.json({ message: 'UNAUTHORIZED' }, { status: 401 });
  }

  const body = await request.json();
  const parsed = batchActionSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { message: 'VALIDATION_ERROR', errors: parsed.error.flatten().fieldErrors },
      { status: 422 },
    );
  }

  const { id } = await context.params;
  const { action, hashes, ...options } = parsed.data;

  try {
    const result = await batchTorrentAction(
      session.user.id,
      id,
      action,
      hashes,
      options,
    );

    if (!result) {
      return NextResponse.json({ message: 'SERVER_NOT_FOUND' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'BATCH_ACTION_FAILED';
    return NextResponse.json({ message }, { status: 400 });
  }
}
