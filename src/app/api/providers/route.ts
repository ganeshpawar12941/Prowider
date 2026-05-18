import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Provider from '@/lib/models/Provider';
import Lead from '@/lib/models/Lead';

export async function GET() {
  try {
    await dbConnect();

    // 1. Fetch all providers in sorting order
    const providers = await Provider.find({}).sort({ code: 1 }).lean();

    // 2. Fetch all leads in reverse chronological order
    const leads = await Lead.find({}).sort({ createdAt: -1 }).lean();

    // 3. Map leads to their assigned providers
    const providersWithLeads = providers.map((provider: any) => {
      const assignedLeads = leads.filter((lead: any) =>
        lead.assignedProviders.some((pId: any) => pId.toString() === provider._id.toString())
      );
      return {
        ...provider,
        assignedLeads,
      };
    });

    return NextResponse.json({ success: true, providers: providersWithLeads });
  } catch (error: any) {
    console.error('API Providers Error:', error);
    return NextResponse.json(
      { error: 'SERVER_ERROR', message: 'Failed to fetch provider data.' },
      { status: 500 }
    );
  }
}
