import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return "TBD";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "TBD";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export const DEPARTMENT_LABELS: Record<string, string> = {
  DEVELOPMENT: "Development",
  AI_ML: "AI / ML",
  CYBERSECURITY: "Cybersecurity",
  RESEARCH_INNOVATION: "Research & Innovation",
  DESIGN: "Design",
  OPERATIONS_MANAGEMENT: "Operations & Management",
};

export const OPERATION_CATEGORY_LABELS: Record<string, string> = {
  UPCOMING: "Upcoming Operations",
  ACTIVE: "Active Operations",
  COMPLETED: "Completed Operations",
  RESEARCH: "Research Operations",
  HACKATHON: "Hackathon Operations",
  INTERNAL: "Internal Team Operations",
};

export const OPERATION_STATUS_LABELS: Record<string, string> = {
  PLANNED: "Planned",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
  ON_HOLD: "On Hold",
  ARCHIVED: "Archived",
};

export const PROJECT_STATUS_LABELS: Record<string, string> = {
  IDEA: "Concept / Idea",
  IN_DEVELOPMENT: "In Development",
  BETA: "Beta Release",
  PRODUCTION: "Production",
  ARCHIVED: "Archived",
};

export const APPLICATION_STATUS_LABELS: Record<string, string> = {
  PENDING: "Pending",
  UNDER_REVIEW: "Under Review",
  SHORTLISTED: "Shortlisted",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

export function parseCsvOrArray(input: unknown): string[] {
  if (Array.isArray(input)) {
    return input
      .map((item) => String(item).trim())
      .filter(Boolean);
  }
  if (typeof input === "string") {
    return input
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}
