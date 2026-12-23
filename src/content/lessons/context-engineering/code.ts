/**
 * Code samples (our own examples). Identifiers and data stay in English;
 * explanatory comments are localized.
 */
import type { Locale } from "@/lib/i18n/config";

const C = {
  en: {
    title: "Build the context for ONE model call (our sketch, not a real SDK).",
    stable: "stable: always needed",
    notes: "survives context resets",
    recent: "keep the last few tool results in full",
    old: "older ones: keep the reference, drop the payload",
    compact: "last resort: summarize, then start a new window",
    keep: "Keep: decisions and why, unresolved bugs, files changed, next step.",
    drop: "Drop: raw tool outputs, repeated messages.",
    unsure: "If unsure whether a detail matters, keep it.",
  },
  vi: {
    title: "Dựng context cho MỘT lần gọi model (phác thảo của chúng tôi, không phải SDK thật).",
    stable: "ổn định: lúc nào cũng cần",
    notes: "sống sót qua các lần reset context",
    recent: "giữ nguyên vài kết quả tool gần nhất",
    old: "kết quả cũ: giữ tham chiếu, bỏ nội dung",
    compact: "phương án cuối: tóm tắt rồi mở window mới",
    keep: "Giữ: quyết định và lý do, bug chưa xử lý, file đã sửa, bước tiếp theo.",
    drop: "Bỏ: output thô của tool, tin nhắn lặp lại.",
    unsure: "Nếu không chắc một chi tiết có quan trọng không, hãy giữ lại.",
  },
  fr: {
    title: "Construire le contexte d'UN appel au modèle (notre esquisse, pas un vrai SDK).",
    stable: "stable : toujours nécessaire",
    notes: "survit aux réinitialisations du contexte",
    recent: "garder en entier les derniers résultats d'outils",
    old: "les plus anciens : garder la référence, jeter le contenu",
    compact: "dernier recours : résumer, puis ouvrir une nouvelle fenêtre",
    keep: "Garder : décisions et raisons, bugs non résolus, fichiers modifiés, prochaine étape.",
    drop: "Jeter : sorties brutes d'outils, messages répétés.",
    unsure: "En cas de doute sur l'importance d'un détail, le garder.",
  },
} satisfies Record<Locale, Record<string, string>>;

export function codeFor(locale: Locale) {
  const c = C[locale];
  return {
    build: `// ${c.title}
const KEEP_RESULTS = 5;
const COMPACT_AT = 100_000; // tokens

async function buildContext(agent: Agent) {
  const cutoff = agent.toolResults.length - KEEP_RESULTS;
  const context = [
    agent.systemPrompt,                 // ${c.stable}
    await readFile("NOTES.md"),         // ${c.notes}
    ...agent.messages,
    ...agent.toolResults.map((r, i) =>
      i >= cutoff
        ? r                             // ${c.recent}
        : { ref: r.path, cleared: true } // ${c.old}
    ),
  ];
  if (countTokens(context) < COMPACT_AT) return context;
  return compact(context);              // ${c.compact}
}`,
    prompt: `${c.keep}
${c.drop}
${c.unsure}`,
  };
}
