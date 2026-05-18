import mongoose, { Schema, Document } from 'mongoose';

export interface ILead extends Document {
  name: string;
  phoneNumber: string;
  city: string;
  serviceType: string;
  description: string;
  assignedProviders: mongoose.Types.ObjectId[];
  createdAt: Date;
}

const LeadSchema = new Schema<ILead>({
  name: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  city: { type: String, required: true },
  serviceType: { type: String, required: true },
  description: { type: String, required: true },
  assignedProviders: [{ type: Schema.Types.ObjectId, ref: 'Provider' }],
  createdAt: { type: Date, default: Date.now },
});

// Compound unique constraint at the database level
LeadSchema.index({ phoneNumber: 1, serviceType: 1 }, { unique: true });

const Lead = mongoose.models.Lead || mongoose.model<ILead>('Lead', LeadSchema);
export default Lead;
