import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Lead from '@/lib/models/Lead';
import Provider from '@/lib/models/Provider';
import AllocationState from '@/lib/models/AllocationState';

export async function POST() {
  try {
    await dbConnect();

    console.log('Clearing all leads and resetting provider counters...');

    // 1. Delete all leads
    const deleteLeadsResult = await Lead.deleteMany({});

    // 2. Reset provider lead received counts to 0 (keeps their current remaining quotas)
    const resetProvidersResult = await Provider.updateMany(
      {},
      { $set: { leadsReceivedCount: 0 } }
    );

    // 3. Reset allocation state indices back to 0
    const resetStateResult = await AllocationState.updateMany(
      {},
      { $set: { lastAssignedIndex: 0 } }
    );

    console.log('Database successfully cleared for re-testing.');

    return NextResponse.json({
      success: true,
      message: 'Lead history cleared and provider counters reset to 0.',
      deletedLeadsCount: deleteLeadsResult.deletedCount,
    });
  } catch (error: any) {
    console.error('Clear Leads API Error:', error);
    return NextResponse.json(
      { error: 'SERVER_ERROR', message: 'Failed to clear database logs.' },
      { status: 500 }
    );
  }
}
