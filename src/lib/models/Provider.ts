import mongoose, { Schema, Document } from 'mongoose';

export interface IProvider extends Document {
  name: string;
  code: string;
  monthlyQuota: number;
  remainingQuota: number;
  leadsReceivedCount: number;
}

const ProviderSchema = new Schema<IProvider>({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  monthlyQuota: { type: Number, required: true, default: 10 },
  remainingQuota: { type: Number, required: true, default: 10 },
  leadsReceivedCount: { type: Number, required: true, default: 0 },
});

const Provider = mongoose.models.Provider || mongoose.model<IProvider>('Provider', ProviderSchema);
export default Provider;
