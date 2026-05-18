import mongoose, { Schema, Document } from 'mongoose';

export interface IAllocationState extends Document {
  serviceType: string;
  lastAssignedIndex: number;
  version: number;
}

const AllocationStateSchema = new Schema<IAllocationState>({
  serviceType: { type: String, required: true, unique: true },
  lastAssignedIndex: { type: Number, required: true, default: 0 },
  version: { type: Number, required: true, default: 0 },
});

const AllocationState = mongoose.models.AllocationState || mongoose.model<IAllocationState>('AllocationState', AllocationStateSchema);
export default AllocationState;
