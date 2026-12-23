import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((val) => (val === "" ? null : val ?? null))
  .refine(
    (val) =>
      val === null ||
      val.startsWith("/") ||
      val.startsWith("data:image/") ||
      /^https?:\/\/.+/i.test(val),
    { message: "Must be a valid http(s) URL, image data URL, or local asset path" }
  );

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const adminUserCreateSchema = z.object({
  name: z.string().min(2, "Name is required").max(120),
  email: z.string().email("Valid email address is required"),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
  role: z.enum(["CO_FOUNDER", "ADMIN", "EDITOR", "MEMBER"]).default("MEMBER"),
  teamMemberId: z.string().optional().nullable(),
});

export const adminUserUpdateSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  role: z.enum(["CO_FOUNDER", "ADMIN", "EDITOR", "MEMBER"]).optional(),
  active: z.boolean().optional(),
  teamMemberId: z.string().optional().nullable(),
  password: z.string().min(6, "Password must be at least 6 characters").max(128).optional(),
});

export const memberSelfProfileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(120),
  imageUrl: optionalUrl,
  bio: z.string().max(4000).optional().nullable(),
  skills: z.array(z.string()).default([]),
  githubUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  portfolioUrl: optionalUrl,
  newPassword: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((v) => (v === "" ? null : v ?? null))
    .refine((v) => v === null || v.length >= 6, {
      message: "New password must be at least 6 characters",
    }),
});

export const founderSchema = z.object({
  name: z.string().min(2).max(120),
  roleTitle: z.string().min(2).max(120).default("Co-Founder"),
  displayOrder: z.coerce.number().int().min(0).default(0),
  photoUrl: optionalUrl,
  bio: z.string().min(5).max(5000),
  skills: z.array(z.string()).default([]),
  technicalInterests: z.array(z.string()).default([]),
  githubUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  twitterUrl: optionalUrl,
  websiteUrl: optionalUrl,
  email: z.string().email().optional().nullable().or(z.literal("")),
  projectsSummary: z.string().max(4000).optional().nullable(),
  contributionsSummary: z.string().max(4000).optional().nullable(),
  isPlaceholderBio: z.boolean().default(false),
});

export const teamMemberSchema = z.object({
  name: z.string().min(2).max(120),
  slug: z.string().min(2).max(120).optional(),
  email: z.string().email().optional().nullable().or(z.literal("")),
  imageUrl: optionalUrl,
  designation: z.string().min(2).max(120),
  department: z.enum([
    "DEVELOPMENT",
    "AI_ML",
    "CYBERSECURITY",
    "RESEARCH_INNOVATION",
    "DESIGN",
    "OPERATIONS_MANAGEMENT",
  ]),
  roleType: z.string().min(2).max(80).default("Core Member"),
  skills: z.array(z.string()).default([]),
  bio: z.string().max(4000).optional().nullable(),
  githubUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  portfolioUrl: optionalUrl,
  joiningDate: z.string().optional().nullable(),
  badgeCode: z.string().max(40).optional().nullable(),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
});

export const operationSchema = z.object({
  name: z.string().min(2).max(160),
  slug: z.string().min(2).max(160).optional(),
  category: z.enum([
    "UPCOMING",
    "ACTIVE",
    "COMPLETED",
    "RESEARCH",
    "HACKATHON",
    "INTERNAL",
  ]),
  status: z.enum(["PLANNED", "IN_PROGRESS", "COMPLETED", "ON_HOLD", "ARCHIVED"]),
  description: z.string().min(5).max(8000),
  coverImage: optionalUrl,
  startDate: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
  progress: z.coerce.number().int().min(0).max(100).default(0),
  goals: z.array(z.string()).default([]),
  documentation: z.string().max(20000).optional().nullable(),
  results: z.string().max(10000).optional().nullable(),
  gallery: z.array(z.string()).default([]),
  location: z.string().max(160).optional().nullable(),
  featured: z.boolean().default(false),
  assignedMemberIds: z.array(z.string()).optional(),
});

export const hackathonSchema = z.object({
  eventName: z.string().min(2).max(160),
  slug: z.string().min(2).max(160).optional(),
  organizer: z.string().max(160).optional().nullable(),
  startDate: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
  location: z.string().max(160).optional().nullable(),
  teamMembersList: z.array(z.string()).default([]),
  problemStatement: z.string().max(5000).optional().nullable(),
  projectDeveloped: z.string().max(200).optional().nullable(),
  description: z.string().max(8000).optional().nullable(),
  certificateUrl: optionalUrl,
  photos: z.array(z.string()).default([]),
  results: z.string().max(2000).optional().nullable(),
  verifiedWinner: z.boolean().default(false),
  verificationNote: z.string().max(500).optional().nullable(),
  featured: z.boolean().default(false),
});

export const projectSchema = z.object({
  title: z.string().min(2).max(160),
  slug: z.string().min(2).max(160).optional(),
  tagline: z.string().min(2).max(240),
  overview: z.string().min(10).max(10000),
  problemStatement: z.string().max(5000).optional().nullable(),
  solution: z.string().max(8000).optional().nullable(),
  techStack: z.array(z.string()).default([]),
  features: z.array(z.string()).default([]),
  screenshots: z.array(z.string()).default([]),
  coverImage: optionalUrl,
  githubUrl: optionalUrl,
  liveUrl: optionalUrl,
  status: z.enum([
    "IDEA",
    "IN_DEVELOPMENT",
    "BETA",
    "PRODUCTION",
    "ARCHIVED",
  ]),
  category: z.string().max(100).default("Software"),
  contributorsList: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
});

export const achievementSchema = z.object({
  title: z.string().min(2).max(160),
  category: z.string().min(2).max(80).default("Milestone"),
  description: z.string().min(5).max(5000),
  issuer: z.string().max(160).optional().nullable(),
  achievedDate: z.string().optional().nullable(),
  imageUrl: optionalUrl,
  proofUrl: optionalUrl,
  verified: z.boolean().default(false),
  verificationNote: z.string().max(500).optional().nullable(),
  hackathonId: z.string().optional().nullable(),
  projectId: z.string().optional().nullable(),
});

export const applicationCreateSchema = z.object({
  name: z.string().min(2, "Full name is required").max(120),
  email: z.string().email("Valid email address is required"),
  phone: z.string().min(7, "Valid phone number is required").max(30),
  departmentPreference: z.enum([
    "DEVELOPMENT",
    "AI_ML",
    "CYBERSECURITY",
    "RESEARCH_INNOVATION",
    "DESIGN",
    "OPERATIONS_MANAGEMENT",
  ]),
  skills: z.array(z.string()).min(1, "Add at least one skill"),
  experience: z.string().min(10, "Please describe your experience").max(5000),
  portfolioUrl: optionalUrl,
  githubUrl: optionalUrl,
  resumeUrl: optionalUrl,
  motivation: z.string().min(20, "Tell us why you want to join (min 20 chars)").max(5000),
});

export const applicationUpdateSchema = z.object({
  status: z.enum([
    "PENDING",
    "UNDER_REVIEW",
    "SHORTLISTED",
    "APPROVED",
    "REJECTED",
  ]),
  adminNotes: z.string().max(3000).optional().nullable(),
  designation: z.string().max(120).optional().nullable(),
});

export const blogPostSchema = z.object({
  title: z.string().min(3).max(200),
  slug: z.string().min(2).max(200).optional(),
  excerpt: z.string().min(10).max(1000),
  content: z.string().min(20).max(40000),
  coverImage: optionalUrl,
  category: z.string().min(2).max(80).default("Engineering"),
  tags: z.array(z.string()).default([]),
  authorName: z.string().min(2).max(120),
  published: z.boolean().default(false),
  readingTime: z.coerce.number().int().min(1).max(60).default(4),
  featured: z.boolean().default(false),
});

export const announcementSchema = z.object({
  title: z.string().min(3).max(160),
  message: z.string().min(5).max(2000),
  type: z.enum(["INFO", "OPERATION", "RECRUITMENT", "EVENT", "URGENT"]),
  linkUrl: optionalUrl,
  linkLabel: z.string().max(60).optional().nullable(),
  active: z.boolean().default(true),
  pinned: z.boolean().default(false),
  expiresAt: z.string().optional().nullable(),
});

export const galleryItemSchema = z.object({
  title: z.string().min(2).max(160),
  caption: z.string().max(1000).optional().nullable(),
  imageUrl: z.string().min(1, "Image URL is required"),
  category: z.string().min(2).max(80).default("Operations"),
  tags: z.array(z.string()).default([]),
  takenAt: z.string().optional().nullable(),
  operationId: z.string().optional().nullable(),
  hackathonId: z.string().optional().nullable(),
  featured: z.boolean().default(false),
});

export const contactMessageSchema = z.object({
  name: z.string().min(2, "Name is required").max(120),
  email: z.string().email("Valid email is required"),
  subject: z.string().min(3, "Subject is required").max(200),
  organization: z.string().max(160).optional().nullable(),
  category: z.string().max(80).default("General"),
  message: z.string().min(10, "Message must be at least 10 characters").max(6000),
});

export const newsletterSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  name: z.string().max(100).optional().nullable(),
});
