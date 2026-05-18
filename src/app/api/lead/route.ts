import { NextResponse } from 'next/server';
import { createAndAssignLead } from '@/lib/services/leadService';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, phoneNumber, city, serviceType, description } = body;

    // Simple backend validation
    if (!name || !phoneNumber || !city || !serviceType || !description) {
      return NextResponse.json(
        { error: 'VALIDATION_FAILED', message: 'All fields are required.' },
        { status: 400 }
      );
    }

    const lead = await createAndAssignLead({
      name,
      phoneNumber,
      city,
      serviceType,
      description,
    });

    return NextResponse.json({ success: true, lead }, { status: 201 }); // Using 201 Created
  } catch (error: any) {
    console.error('API Lead Error:', error);

    if (error.message === 'DUPLICATE_LEAD') {
      return NextResponse.json(
        { error: 'DUPLICATE_LEAD', message: 'Same phone number cannot create another lead for the same service.' },
        { status: 409 }
      );
    }

    if (error.message.includes('quota') || error.message.includes('Quota')) {
      return NextResponse.json(
        { error: 'OUT_OF_QUOTA', message: error.message },
        { status: 422 }
      );
    }

    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'An unexpected backend error occurred.' },
      { status: 500 }
    );
  }
}
