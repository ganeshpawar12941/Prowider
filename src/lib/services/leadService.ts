import Lead, { ILead } from '../models/Lead';
import Provider from '../models/Provider';
import { allocateProviders } from './allocationEngine';
import dbConnect from '../db';

export async function createAndAssignLead(data: {
  name: string;
  phoneNumber: string;
  city: string;
  serviceType: string;
  description: string;
}): Promise<ILead> {
  await dbConnect();

  const { name, phoneNumber, city, serviceType, description } = data;

  // 1. Persist the lead first (without providers) to enforce database-level duplicate checks
  let lead = new Lead({
    name,
    phoneNumber,
    city,
    serviceType,
    description,
    assignedProviders: [],
  });

  try {
    await lead.save();
    console.log(`Lead saved successfully for phone: ${phoneNumber}, service: ${serviceType}`);
  } catch (error: any) {
    // Check for MongoDB duplicate key error (code 11000)
    if (error.code === 11000) {
      console.warn(`Duplicate lead detected for phone: ${phoneNumber}, service: ${serviceType}`);
      throw new Error('DUPLICATE_LEAD');
    }
    throw error;
  }

  // 2. Automatically trigger assignment engine
  try {
    const assignedCodes = await allocateProviders(serviceType);
    console.log(`Successfully allocated providers: ${assignedCodes.join(', ')}`);

    // Fetch ObjectIds of allocated providers
    const providers = await Provider.find({ code: { $in: assignedCodes } });
    const providerIds = providers.map((p) => p._id);

    // 3. Update the lead with assigned providers
    lead.assignedProviders = providerIds as any;
    await lead.save();

    // Populate and return
    const populatedLead = await Lead.findById(lead._id).populate('assignedProviders');
    return populatedLead!;
  } catch (assignmentError: any) {
    console.error(`Failed to assign providers for lead ${lead._id}:`, assignmentError);
    // If provider assignment completely fails (e.g. all quotas exhausted), we should delete or mark the lead.
    // In our case, let's keep the lead but let the error bubbles up so the user gets correct error feedback.
    throw assignmentError;
  }
}
