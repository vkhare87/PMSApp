"use client";

import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface WordCountTextareaProps {
  value: string;
  onChange: (value: string) => void;
  maxWords: number;
  label: string;
  placeholder?: string;
}

export function WordCountTextarea({
  value,
  onChange,
  maxWords,
  label,
  placeholder,
}: WordCountTextareaProps) {
  const wordCount = value.trim() === "" ? 0 : value.trim().split(/\s+/).length;
  const isOverLimit = wordCount > maxWords;

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={6}
        className={isOverLimit ? "border-red-500 focus-visible:ring-red-500" : ""}
      />
      <p className={`text-sm ${isOverLimit ? "text-red-500 font-medium" : "text-muted-foreground"}`}>
        {wordCount} / {maxWords} words
      </p>
    </div>
  );
}
