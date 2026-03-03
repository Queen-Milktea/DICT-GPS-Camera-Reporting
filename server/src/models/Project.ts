import { Schema, model, InferSchemaType } from 'mongoose';

const projectSchema = new Schema({
  name: { type: String, required: true, trim: true },
  code: { type: String, trim: true },
  description: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

projectSchema.index({ name: 1 }, { unique: true });
projectSchema.index({ code: 1 }, { unique: true, sparse: true });

export type ProjectDoc = InferSchemaType<typeof projectSchema> & { _id: string };
export const Project = model('Project', projectSchema);