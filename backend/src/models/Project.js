import mongoose from "mongoose";

export const PROJECT_CATEGORIES = [
  "Website Development",
  "E-commerce",
  "UI/UX Design",
  "Web Application",
  "Business Website",
  "Landing Page",
];

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Project title is required."],
      trim: true,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: [true, "Project slug is required."],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug may only contain lowercase letters, numbers, and hyphens."],
      maxlength: 140,
    },
    category: {
      type: String,
      required: [true, "Category is required."],
      enum: PROJECT_CATEGORIES,
    },
    shortDescription: {
      type: String,
      required: [true, "Short description is required."],
      trim: true,
      maxlength: 360,
    },
    fullDescription: {
      type: String,
      default: "",
      trim: true,
      maxlength: 8000,
    },
    coverImage: {
      type: String,
      default: "",
      trim: true,
    },
    galleryImages: {
      type: [String],
      default: [],
    },
    technologies: {
      type: [String],
      default: [],
    },
    liveUrl: {
      type: String,
      default: "",
      trim: true,
    },
    githubUrl: {
      type: String,
      default: "",
      trim: true,
    },
    projectYear: {
      type: String,
      default: String(new Date().getFullYear()),
      trim: true,
      maxlength: 20,
    },
    projectRole: {
      type: String,
      default: "",
      trim: true,
      maxlength: 120,
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    published: {
      type: Boolean,
      default: false,
      index: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
      index: true,
    },
  },
  { timestamps: true }
);

projectSchema.index({ published: 1, sortOrder: 1, createdAt: -1 });
projectSchema.index({ published: 1, featured: 1, sortOrder: 1 });

export const Project = mongoose.models.Project || mongoose.model("Project", projectSchema);
