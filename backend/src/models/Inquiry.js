import mongoose from "mongoose";

export const INQUIRY_STATUSES = [
  "New",
  "Read",
  "In Progress",
  "Contacted",
  "Completed",
  "Archived",
];

const inquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required."],
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: [true, "Email is required."],
      lowercase: true,
      trim: true,
      maxlength: 180,
    },
    businessName: {
      type: String,
      default: "",
      trim: true,
      maxlength: 160,
    },
    projectType: {
      type: String,
      required: [true, "Project type is required."],
      trim: true,
      maxlength: 100,
    },
    budget: {
      type: String,
      default: "",
      trim: true,
      maxlength: 100,
    },
    message: {
      type: String,
      required: [true, "Project details are required."],
      trim: true,
      maxlength: 4000,
    },
    status: {
      type: String,
      enum: INQUIRY_STATUSES,
      default: "New",
      index: true,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
      maxlength: 4000,
    },
  },
  { timestamps: true }
);

inquirySchema.index({ createdAt: -1 });
inquirySchema.index({ status: 1, createdAt: -1 });

export const Inquiry = mongoose.models.Inquiry || mongoose.model("Inquiry", inquirySchema);
