import type { Lesson } from "@/content/schema";
import { en } from "./en";
import { fr } from "./fr";
import { review } from "./review";
import { sources } from "./sources";
import { visuals } from "./visuals";
import { vi } from "./vi";

const lesson: Lesson = {
  id: "lesson-0004",
  slug: "context-engineering",
  version: 1,
  createdOn: "2026-12-24",
  status: "draft",
  level: "intermediate",
  topics: ["ai-agents", "claude-code", "multi-agent-systems"],
  keywords: [
    "context engineering",
    "context window",
    "context rot",
    "attention budget",
    "just-in-time retrieval",
    "compaction",
    "agent memory",
    "sub-agents",
  ],
  sources,
  interactives: visuals,
  review,
  provenance: { method: "lesson-generation-skill", candidateId: "2026-11-24-anthropic-context-engineering" },
  content: { en, vi, fr },
};

export default lesson;
