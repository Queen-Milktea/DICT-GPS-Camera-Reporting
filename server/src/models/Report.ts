import { Schema, model, InferSchemaType } from 'mongoose';

const reportSchema = new Schema({
  employee: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  project: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  eventType: { type: String, required: true },
  description: { type: String, default: '' },
  imageUrl: { type: String, required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  address: { type: String, required: true },
  capturedAt: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
});

reportSchema.index({ employee: 1 });
reportSchema.index({ project: 1 });
reportSchema.index({ eventType: 1 });
reportSchema.index({ capturedAt: -1 });

export type ReportDoc = InferSchemaType<typeof reportSchema> & { _id: string };
export const Report = model('Report', reportSchema);
