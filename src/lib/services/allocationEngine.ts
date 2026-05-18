import Provider from '../models/Provider';
import AllocationState from '../models/AllocationState';
import dbConnect from '../db';

interface ServiceConfig {
  mandatory: string[];
  pool: string[];
  neededFromPool: number;
}

const SERVICE_CONFIGS: Record<string, ServiceConfig> = {
  Service1: {
    mandatory: ['provider_1'],
    pool: ['provider_2', 'provider_3', 'provider_4'],
    neededFromPool: 2,
  },
  Service2: {
    mandatory: ['provider_5'],
    pool: ['provider_6', 'provider_7', 'provider_8'],
    neededFromPool: 2,
  },
  Service3: {
    mandatory: ['provider_1', 'provider_4'],
    pool: ['provider_2', 'provider_3', 'provider_5', 'provider_6', 'provider_7', 'provider_8'],
    neededFromPool: 1,
  },
};

/**
 * Concurrency-safe round-robin allocation engine using optimistic locking
 * and atomic quota updates. Retries on conflict or split-second quota exhaustion.
 */
export async function allocateProviders(serviceType: string): Promise<string[]> {
  await dbConnect();

  const config = SERVICE_CONFIGS[serviceType];
  if (!config) {
    throw new Error(`Unsupported service type: ${serviceType}`);
  }

  const maxRetries = 5;
  let attempt = 0;

  while (attempt < maxRetries) {
    attempt++;
    console.log(`Allocation attempt ${attempt} for ${serviceType}`);

    const allocatedCodes: string[] = [];
    const rollbackMandatory: string[] = [];
    let failed = false;

    // 1. Atomically deduct quota from mandatory providers
    for (const code of config.mandatory) {
      const provider = await Provider.findOneAndUpdate(
        { code, remainingQuota: { $gt: 0 } },
        { $inc: { remainingQuota: -1, leadsReceivedCount: 1 } },
        { new: true }
      );

      if (!provider) {
        console.warn(`Mandatory provider ${code} has no remaining quota or does not exist.`);
        failed = true;
        break;
      }
      allocatedCodes.push(code);
      rollbackMandatory.push(code);
    }

    if (failed) {
      // Rollback mandatory quota deductions and fail/retry
      await rollbackQuotas(rollbackMandatory);
      throw new Error(`Mandatory provider for ${serviceType} has exhausted their quota.`);
    }

    // 2. Resolve round-robin for fair pool providers
    if (config.neededFromPool > 0) {
      // Read current allocation state
      let state = await AllocationState.findOne({ serviceType });
      if (!state) {
        // Fallback if not seeded, though it should be
        state = await AllocationState.create({
          serviceType,
          lastAssignedIndex: 0,
          version: 1,
        });
      }

      // Fetch all pool providers
      const poolProviders = await Provider.find({ code: { $in: config.pool } });
      const providerMap = new Map(poolProviders.map((p) => [p.code, p]));

      // Determine starting index and circular scan order
      const poolSize = config.pool.length;
      const startIndex = (state.lastAssignedIndex + 1) % poolSize;
      
      const scanOrder: string[] = [];
      for (let i = 0; i < poolSize; i++) {
        scanOrder.push(config.pool[(startIndex + i) % poolSize]);
      }

      // Filter providers who have quota
      const eligiblePoolCodes = scanOrder.filter((code) => {
        const p = providerMap.get(code);
        return p && p.remainingQuota > 0;
      });

      if (eligiblePoolCodes.length < config.neededFromPool) {
        // Not enough quota in fair pool
        await rollbackQuotas(rollbackMandatory);
        throw new Error(`Insufficient provider quota available in the fair pool for ${serviceType}.`);
      }

      // Select next N providers
      const selectedPoolCodes = eligiblePoolCodes.slice(0, config.neededFromPool);

      // Determine the new index (index of the last selected provider in the original config.pool array)
      const lastSelectedCode = selectedPoolCodes[selectedPoolCodes.length - 1];
      const newLastIndex = config.pool.indexOf(lastSelectedCode);

      // Optimistically update the allocation state pointer
      const stateUpdate = await AllocationState.findOneAndUpdate(
        { serviceType, version: state.version },
        { $set: { lastAssignedIndex: newLastIndex }, $inc: { version: 1 } },
        { new: true }
      );

      if (!stateUpdate) {
        // Concurrency conflict! Someone updated the state between our read and write.
        // Rollback mandatory and retry
        console.log(`Version conflict updating allocation state for ${serviceType}. Retrying...`);
        await rollbackQuotas(rollbackMandatory);
        continue; // Retry the loop
      }

      // Atomically deduct quotas from selected pool providers
      const rollbackPool: string[] = [];
      let poolDeductionFailed = false;

      for (const code of selectedPoolCodes) {
        const provider = await Provider.findOneAndUpdate(
          { code, remainingQuota: { $gt: 0 } },
          { $inc: { remainingQuota: -1, leadsReceivedCount: 1 } },
          { new: true }
        );

        if (!provider) {
          poolDeductionFailed = true;
          break;
        }
        rollbackPool.push(code);
        allocatedCodes.push(code);
      }

      if (poolDeductionFailed) {
        // Concurrency conflict! A pool provider ran out of quota in the split-second
        // between our fetch and update. Rollback everything and retry.
        console.log(`Quota deduction conflict for pool provider. Rolling back and retrying...`);
        await rollbackQuotas([...rollbackMandatory, ...rollbackPool]);
        continue;
      }
    }

    // Success! Return the final allocated provider codes
    return allocatedCodes;
  }

  throw new Error(`Failed to allocate providers for ${serviceType} after ${maxRetries} concurrent retry attempts.`);
}

/**
 * Rollback helper to increment quota and decrement leads count on failure
 */
async function rollbackQuotas(providerCodes: string[]) {
  if (providerCodes.length === 0) return;
  console.log(`Rolling back quotas for providers: ${providerCodes.join(', ')}`);
  
  await Promise.all(
    providerCodes.map((code) =>
      Provider.findOneAndUpdate(
        { code },
        { $inc: { remainingQuota: 1, leadsReceivedCount: -1 } }
      )
    )
  );
}
