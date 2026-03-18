import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatScore(score: number | null | undefined): string {
  if (score === null || score === undefined) return "-";
  return score.toFixed(2);
}

export function getScoreColor(score: number): string {
  if (score < 0.7) return "text-red-600";
  if (score < 0.9) return "text-yellow-600";
  return "text-green-600";
}

export function getScoreBgColor(score: number): string {
  if (score < 0.7) return "bg-red-50 border-red-200";
  if (score < 0.9) return "bg-yellow-50 border-yellow-200";
  return "bg-green-50 border-green-200";
}
