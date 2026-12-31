import type { SourceRef } from "@/content/schema";

/** Opened and checked on accessedOn. Authors exactly as credited on the page ("Written by …"). */
export const sources: SourceRef[] = [
  {
    id: "context-engineering",
    title: "Effective context engineering for AI agents",
    publisher: "Anthropic",
    authors: ["Prithvi Rajasekaran", "Ethan Dixon", "Carly Ryan", "Jeremy Hadfield"],
    url: "https://www.anthropic.com/research/effective-context-engineering-for-ai-agents",
    publishedOn: "2025-09-29",
    accessedOn: "2026-12-24",
    role: "primary",
    note: {
      en: "Primary source for the definitions, context rot, the attention budget, just-in-time retrieval, compaction, note-taking and sub-agents. The migration scenario, chart, diagrams and code are ours.",
      vi: "Nguồn chính cho các định nghĩa, context rot, ngân sách chú ý, truy xuất just-in-time, compaction, ghi chú và sub-agent. Kịch bản migration, biểu đồ, sơ đồ và code là của chúng tôi.",
      fr: "Source principale pour les définitions, le context rot, le budget d'attention, la récupération juste-à-temps, la compaction, la prise de notes et les sous-agents. Le scénario de migration, le graphique, les schémas et le code sont de nous.",
    },
  },
];
