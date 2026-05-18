import Provider from './models/Provider';
import AllocationState from './models/AllocationState';
import Lead from './models/Lead';
import WebhookEvent from './models/WebhookEvent';

export async function seedDatabase() {
  try {
    const providerCount = await Provider.countDocuments();
    if (providerCount > 0) {
      console.log('Database already seeded with providers. Skipping auto-seed.');
      return;
    }

    console.log('Seeding database with default providers and allocation states...');

    // 1. Clear any remnants just in case
    await Provider.deleteMany({});
    await AllocationState.deleteMany({});
    await Lead.deleteMany({});
    await WebhookEvent.deleteMany({});

    // 2. Insert 8 Providers
    const providersData = Array.from({ length: 8 }, (_, i) => {
      const num = i + 1;
      return {
        name: `Provider ${num}`,
        code: `provider_${num}`,
        monthlyQuota: 10,
        remainingQuota: 10,
        leadsReceivedCount: 0,
      };
    });
    await Provider.insertMany(providersData);
    console.log('Successfully seeded 8 providers.');

    // 3. Insert Initial Allocation States for each service
    const initialStates = [
      { serviceType: 'Service1', lastAssignedIndex: 0, version: 1 },
      { serviceType: 'Service2', lastAssignedIndex: 0, version: 1 },
      { serviceType: 'Service3', lastAssignedIndex: 0, version: 1 },
    ];
    await AllocationState.insertMany(initialStates);
    console.log('Successfully seeded allocation states.');

  } catch (error) {
    console.error('Error during auto-seeding:', error);
  }
}
