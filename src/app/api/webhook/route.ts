import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import WebhookEvent from '@/lib/models/WebhookEvent';
import Provider from '@/lib/models/Provider';

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { eventId } = body;

    if (!eventId) {
      return NextResponse.json(
        { error: 'BAD_REQUEST', message: 'eventId is required for idempotency verification.' },
        { status: 400 }
      );
    }

    // 1. Enforce Idempotency at DB level by inserting eventId with unique constraint
    try {
      const event = new WebhookEvent({ eventId, status: 'processed' });
      await event.save();
      console.log(`Webhook Event ID ${eventId} recorded successfully.`);
    } catch (dbError: any) {
      if (dbError.code === 11000) {
        console.warn(`Idempotency trigger: Webhook Event ID ${eventId} was already processed.`);
        return NextResponse.json(
          { success: true, duplicated: true, message: 'Event already processed (idempotency match).' },
          { status: 200 }
        );
      }
      throw dbError;
    }

    // 2. Perform the actual business logic: Reset all provider quotas to 10
    console.log(`Resetting remaining quota to 10 for all providers...`);
    const updateResult = await Provider.updateMany({}, { $set: { remainingQuota: 10 } });
    console.log(`Reset result:`, updateResult);

    return NextResponse.json({
      success: true,
      message: 'Provider quotas successfully reset to 10.',
      eventId,
    });
  } catch (error: any) {
    console.error('Webhook API Error:', error);
    return NextResponse.json(
      { error: 'SERVER_ERROR', message: 'Failed to process webhook.' },
      { status: 500 }
    );
  }
}
