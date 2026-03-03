import { Schema, model, InferSchemaType } from 'mongoose';

const userSchema = new Schema({
  role: { type: String, enum: ['ADMIN', 'EMPLOYEE'], required: true },
  employeeNo: { type: String },
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  isEmailVerified: { type: Boolean, default: false },
  emailVerificationCodeHash: { type: String },
  emailVerificationCodeExpiresAt: { type: Date },
  assignedProjects: [{ type: Schema.Types.ObjectId, ref: 'Project' }],
  createdAt: { type: Date, default: Date.now },
});

userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ employeeNo: 1 }, { unique: true, sparse: true });

export type UserDoc = InferSchemaType<typeof userSchema> & { _id: string };
export const User = model('User', userSchema);
