import type { ChartFrame, ChartSpec, FlowEdge, FlowExplorerSpec, FlowNode, Localized, VisualSpec } from "@/content/schema";

const L = (en: string, vi: string, fr: string): Localized => ({ en, vi, fr });

/* ------------------------------------------------------------------ */
/* 1. How context grows over a long task (our arithmetic)              */
/* ------------------------------------------------------------------ */

/** All sizes in thousands of tokens. Illustrative parameters, not measurements. */
export const GROWTH = {
  base: 10, // system prompt + tool definitions
  perStep: 0.5, // the agent's own message at each step
  keptResults: 5, // tool results kept in full when clearing
  compactAt: 100, // compaction threshold
  summary: 5, // size of the compaction summary
  stepsPerSubagent: 10,
  subagentReturn: 2, // delegation message + distilled summary
} as const;

export function keepAll(steps: number, result: number): number {
  return GROWTH.base + steps * (GROWTH.perStep + result);
}

export function clearResults(steps: number, result: number): number {
  return GROWTH.base + steps * GROWTH.perStep + Math.min(steps, GROWTH.keptResults) * result;
}

export function compact(steps: number, result: number): { size: number; runs: number } {
  let size: number = GROWTH.base;
  let runs = 0;
  for (let i = 0; i < steps; i++) {
    size += GROWTH.perStep + result;
    if (size >= GROWTH.compactAt) {
      size = GROWTH.base + GROWTH.summary;
      runs += 1;
    }
  }
  return { size, runs };
}

/** The lead agent's context only; each sub-agent fills a separate window. */
export function leadWithSubagents(steps: number): number {
  return GROWTH.base + Math.floor(steps / GROWTH.stepsPerSubagent) * GROWTH.subagentReturn;
}

function frame(steps: number, result: number): ChartFrame {
  const all = Math.round(keepAll(steps, result));
  const cleared = Math.round(clearResults(steps, result));
  const compacted = compact(steps, result);
  const lead = Math.round(leadWithSubagents(steps));
  return {
    label: L(`Step ${steps}`, `Bước ${steps}`, `Étape ${steps}`),
    caption: L(
      `After ${steps} steps: about ${all}k tokens if you keep everything, ${cleared}k if you clear old tool results. Compactions so far: ${compacted.runs}.`,
      `Sau ${steps} bước: khoảng ${all}k token nếu giữ tất cả, ${cleared}k nếu xóa kết quả tool cũ. Số lần compaction đến lúc này: ${compacted.runs}.`,
      `Après ${steps} étapes : environ ${all}k tokens si l'on garde tout, ${cleared}k si l'on efface les anciens résultats. Compactions jusqu'ici : ${compacted.runs}.`,
    ),
    bars: [
      { label: L("Keep all", "Giữ tất cả", "Tout garder"), value: all, tone: "bad" },
      { label: L("Clear results", "Xóa kết quả", "Effacer"), value: cleared, tone: "accent" },
      { label: L("Compact", "Compaction", "Compacter"), value: Math.round(compacted.size), tone: "accent" },
      { label: L("Sub-agents", "Sub-agent", "Sous-agents"), value: lead, tone: "ok" },
    ],
  };
}

const STEPS = [5, 10, 15, 20, 30, 40];

export const growthChart: ChartSpec = {
  kind: "chart",
  id: "context-growth",
  valueLabel: L("Context size (thousand tokens)", "Kích thước context (nghìn token)", "Taille du contexte (milliers de tokens)"),
  valueFormat: "integer",
  yMax: 200,
  xLabels: "all",
  method: L(
    "our arithmetic, not a measurement: 10k tokens of prompt and tools, 0.5k per step, last 5 results kept when clearing, compaction at 100k into a 5k summary, one sub-agent per 10 steps returning 2k (lead agent only).",
    "phép tính của chúng tôi, không phải số đo: 10k token cho prompt và tool, 0,5k mỗi bước, giữ 5 kết quả gần nhất khi xóa, compaction ở mức 100k thành bản tóm tắt 5k, mỗi 10 bước một sub-agent trả về 2k (chỉ tính agent chính).",
    "notre calcul, pas une mesure : 10k tokens de prompt et d'outils, 0,5k par étape, 5 derniers résultats gardés lors de l'effacement, compaction à 100k en un résumé de 5k, un sous-agent toutes les 10 étapes renvoyant 2k (agent principal seul).",
  ),
  scenarios: [
    {
      id: "verbose",
      label: L("Verbose tools (4k per result)", "Tool dài dòng (4k mỗi kết quả)", "Outils verbeux (4k par résultat)"),
      frames: STEPS.map((s) => frame(s, 4)),
    },
    {
      id: "lean",
      label: L("Lean tools (1k per result)", "Tool gọn (1k mỗi kết quả)", "Outils sobres (1k par résultat)"),
      frames: STEPS.map((s) => frame(s, 1)),
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 2. Three ways past the window limit (flow)                          */
/* ------------------------------------------------------------------ */

const compactionNodes: FlowNode[] = [
  { id: "history", kind: "io", label: L("Full history, near the limit", "Lịch sử đầy, gần giới hạn", "Historique presque plein"), x: 170, y: 30, w: 230, h: 40 },
  { id: "summarizer", kind: "llm", label: L("Model summarizes", "Model tóm tắt", "Le modèle résume"), x: 170, y: 105, w: 180, h: 40 },
  { id: "window", kind: "io", label: L("New window: summary", "Window mới: bản tóm tắt", "Nouvelle fenêtre : résumé"), x: 170, y: 180, w: 210, h: 40 },
  { id: "agent", kind: "llm", label: L("Agent continues", "Agent làm tiếp", "L'agent continue"), x: 170, y: 255, w: 180, h: 40 },
  { id: "done", kind: "stop", label: L("Result", "Kết quả", "Résultat"), x: 170, y: 330, w: 140, h: 40 },
];
const compactionEdges: FlowEdge[] = [
  { id: "c1", from: "history", to: "summarizer" },
  { id: "c2", from: "summarizer", to: "window" },
  { id: "c3", from: "window", to: "agent" },
  { id: "c4", from: "agent", to: "done" },
];

const notesNodes: FlowNode[] = [
  { id: "agent", kind: "llm", label: L("Agent works", "Agent làm việc", "L'agent travaille"), x: 100, y: 40, w: 160, h: 40 },
  { id: "notes", kind: "tool", label: L("NOTES.md", "NOTES.md", "NOTES.md"), x: 260, y: 125, w: 120, h: 40 },
  { id: "reset", kind: "code", label: L("Context reset", "Reset context", "Contexte réinitialisé"), x: 100, y: 125, w: 160, h: 40 },
  { id: "fresh", kind: "llm", label: L("Agent, clean window", "Agent, window sạch", "Agent, fenêtre vierge"), x: 170, y: 220, w: 190, h: 40 },
  { id: "done", kind: "stop", label: L("Result", "Kết quả", "Résultat"), x: 170, y: 310, w: 140, h: 40 },
];
const notesEdges: FlowEdge[] = [
  { id: "n1", from: "agent", to: "notes" },
  { id: "n2", from: "agent", to: "reset" },
  { id: "n3", from: "reset", to: "fresh" },
  { id: "n4", from: "notes", to: "fresh" },
  { id: "n5", from: "fresh", to: "done" },
];

const subagentNodes: FlowNode[] = [
  { id: "lead", kind: "llm", label: L("Lead agent plans", "Agent chính lên kế hoạch", "L'agent principal planifie"), x: 170, y: 35, w: 210, h: 40 },
  { id: "a", kind: "llm", label: L("Sub-agent A", "Sub-agent A", "Sous-agent A"), x: 88, y: 130, w: 140, h: 40 },
  { id: "b", kind: "llm", label: L("Sub-agent B", "Sub-agent B", "Sous-agent B"), x: 252, y: 130, w: 140, h: 40 },
  { id: "merge", kind: "llm", label: L("Lead agent synthesizes", "Agent chính tổng hợp", "L'agent principal synthétise"), x: 170, y: 225, w: 220, h: 40 },
  { id: "done", kind: "stop", label: L("Result", "Kết quả", "Résultat"), x: 170, y: 315, w: 140, h: 40 },
];
const subagentEdges: FlowEdge[] = [
  { id: "s1", from: "lead", to: "a" },
  { id: "s2", from: "lead", to: "b" },
  { id: "s3", from: "a", to: "merge" },
  { id: "s4", from: "b", to: "merge" },
  { id: "s5", from: "merge", to: "done" },
];

export const longHorizon: FlowExplorerSpec = {
  kind: "flow",
  id: "long-horizon",
  viewBox: { width: 340, height: 365 },
  scenarioLabel: L("Technique", "Kỹ thuật", "Technique"),
  metrics: "none",
  scenarios: [
    {
      id: "compaction",
      label: L("Compaction", "Compaction", "Compaction"),
      controlFlow: L(
        "Your code triggers it near the limit; the model decides what to keep.",
        "Code của bạn kích hoạt khi gần giới hạn; model quyết định giữ lại gì.",
        "Votre code la déclenche près de la limite ; le modèle décide quoi garder.",
      ),
      nodes: compactionNodes,
      edges: compactionEdges,
      variants: [
        {
          id: "recall-first",
          label: L("Recall first", "Ưu tiên giữ đủ", "Rappel d'abord"),
          steps: [
            { nodes: ["history"], edges: [], calls: 0, caption: L("The migration agent is near its limit: file dumps, test logs, and one early decision not to touch the billing table.", "Agent migration gần chạm giới hạn: nội dung file, log test, và một quyết định từ sớm là không đụng vào bảng billing.", "L'agent de migration approche de sa limite : fichiers, logs de tests, et une décision précoce de ne pas toucher à la table billing.") },
            { nodes: ["summarizer"], edges: ["c1"], calls: 1, caption: L("The prompt says: keep decisions, open bugs and next steps; drop raw outputs; when unsure, keep.", "Prompt yêu cầu: giữ quyết định, bug còn mở và bước tiếp theo; bỏ output thô; không chắc thì giữ.", "Le prompt demande : garder décisions, bugs ouverts et prochaines étapes ; jeter les sorties brutes ; dans le doute, garder.") },
            { nodes: ["window"], edges: ["c2"], calls: 0, caption: L("The new window holds a short summary, including the billing decision and its reason.", "Window mới chứa một bản tóm tắt ngắn, có cả quyết định về billing và lý do.", "La nouvelle fenêtre contient un résumé court, avec la décision sur billing et sa raison.") },
            { nodes: ["agent"], edges: ["c3"], calls: 1, caption: L("The agent carries on without rereading everything.", "Agent làm tiếp mà không phải đọc lại mọi thứ.", "L'agent poursuit sans tout relire.") },
            { nodes: ["done"], edges: ["c4"], calls: 0, outcome: "success", caption: L("The migration finishes and the billing table is untouched.", "Migration hoàn tất và bảng billing vẫn nguyên vẹn.", "La migration se termine et la table billing est intacte.") },
          ],
        },
        {
          id: "too-aggressive",
          label: L("Too aggressive", "Cắt quá tay", "Trop agressive"),
          steps: [
            { nodes: ["history"], edges: [], calls: 0, caption: L("Same history, same early decision about the billing table.", "Cùng lịch sử, cùng quyết định từ sớm về bảng billing.", "Même historique, même décision précoce sur la table billing.") },
            { nodes: ["summarizer"], edges: ["c1"], calls: 1, caption: L("This time the prompt only says: summarize in three sentences.", "Lần này prompt chỉ nói: tóm tắt trong ba câu.", "Cette fois, le prompt dit seulement : résume en trois phrases.") },
            { nodes: ["window"], edges: ["c2"], calls: 0, caption: L("The summary reads well, but the billing decision is gone. Nothing signals the loss.", "Bản tóm tắt đọc rất ổn, nhưng quyết định về billing đã mất. Không có gì báo hiệu điều đó.", "Le résumé se lit bien, mais la décision sur billing a disparu. Rien ne signale la perte.") },
            { nodes: ["agent"], edges: ["c3"], calls: 1, caption: L("The agent confidently continues, and migrates billing too.", "Agent tự tin làm tiếp, và migrate luôn cả billing.", "L'agent continue avec assurance, et migre aussi billing.") },
            { nodes: ["done"], edges: ["c4"], calls: 0, outcome: "failed", caption: L("The detail mattered 30 steps later. Tune for recall first, then trim.", "Chi tiết đó quan trọng ở 30 bước sau. Hãy ưu tiên giữ đủ trước, rồi mới cắt bớt.", "Le détail comptait 30 étapes plus tard. Visez d'abord le rappel, puis élaguez.") },
          ],
        },
      ],
    },
    {
      id: "notes",
      label: L("Note-taking", "Ghi chú", "Prise de notes"),
      controlFlow: L(
        "The agent writes to a file outside the window and reads it back later.",
        "Agent ghi vào một file nằm ngoài window và đọc lại sau.",
        "L'agent écrit dans un fichier hors de la fenêtre et le relit plus tard.",
      ),
      nodes: notesNodes,
      edges: notesEdges,
      variants: [
        {
          id: "with-notes",
          label: L("With notes", "Có ghi chú", "Avec notes"),
          steps: [
            { nodes: ["agent"], edges: [], calls: 1, caption: L("The agent migrates service 12 of 30.", "Agent migrate service thứ 12 trên 30.", "L'agent migre le service 12 sur 30.") },
            { nodes: ["agent", "notes"], edges: ["n1"], calls: 1, caption: L("It writes: 12 of 30 done, service 7 skipped (flaky test), next is orders.", "Nó ghi: xong 12/30, bỏ qua service 7 (test chập chờn), tiếp theo là orders.", "Il note : 12 sur 30 faits, service 7 sauté (test instable), prochain : orders.") },
            { nodes: ["reset"], edges: ["n2"], calls: 0, caption: L("The window is reset. Everything that was only in context is gone.", "Window bị reset. Mọi thứ chỉ nằm trong context đều mất.", "La fenêtre est réinitialisée. Tout ce qui n'était que dans le contexte disparaît.") },
            { nodes: ["fresh", "notes"], edges: ["n3", "n4"], calls: 1, caption: L("The agent starts clean, reads NOTES.md, and knows exactly where it was.", "Agent bắt đầu với window sạch, đọc NOTES.md và biết chính xác mình đang ở đâu.", "L'agent repart à neuf, lit NOTES.md et sait exactement où il en était.") },
            { nodes: ["done"], edges: ["n5"], calls: 0, outcome: "success", caption: L("It resumes at orders and comes back to service 7 at the end.", "Nó tiếp tục từ orders và quay lại service 7 ở cuối.", "Il reprend à orders et revient au service 7 à la fin.") },
          ],
        },
        {
          id: "without-notes",
          label: L("Without notes", "Không ghi chú", "Sans notes"),
          hiddenNodes: ["notes"],
          steps: [
            { nodes: ["agent"], edges: [], calls: 1, caption: L("Same work, but progress lives only in the conversation.", "Cùng công việc, nhưng tiến độ chỉ nằm trong cuộc hội thoại.", "Même travail, mais l'avancement n'existe que dans la conversation.") },
            { nodes: ["reset"], edges: ["n2"], calls: 0, caption: L("The window is reset.", "Window bị reset.", "La fenêtre est réinitialisée.") },
            { nodes: ["fresh"], edges: ["n3"], calls: 1, caption: L("The agent has to rediscover which services are done by inspecting the code again.", "Agent phải dò lại code để biết service nào đã xong.", "L'agent doit réinspecter le code pour retrouver les services déjà faits.") },
            { nodes: ["done"], edges: ["n5"], calls: 0, outcome: "failed", caption: L("Service 7 looks untouched for no reason: the skip and its cause were never written down.", "Service 7 trông như bị bỏ sót vô cớ: việc bỏ qua và lý do chưa bao giờ được ghi lại.", "Le service 7 semble oublié sans raison : le saut et sa cause n'ont jamais été écrits.") },
          ],
        },
      ],
    },
    {
      id: "subagents",
      label: L("Sub-agents", "Sub-agent", "Sous-agents"),
      controlFlow: L(
        "The lead agent delegates focused questions; each sub-agent has its own window.",
        "Agent chính giao các câu hỏi hẹp; mỗi sub-agent có window riêng.",
        "L'agent principal délègue des questions ciblées ; chaque sous-agent a sa propre fenêtre.",
      ),
      nodes: subagentNodes,
      edges: subagentEdges,
      variants: [
        {
          id: "distilled",
          label: L("Distilled summaries", "Tóm tắt cô đọng", "Résumés condensés"),
          steps: [
            { nodes: ["lead"], edges: [], calls: 1, caption: L("The lead splits the question: A finds callers of the old API, B finds its undocumented behavior.", "Agent chính chia câu hỏi: A tìm nơi gọi API cũ, B tìm hành vi không có trong tài liệu.", "L'agent principal découpe : A cherche les appelants de l'ancienne API, B ses comportements non documentés.") },
            { nodes: ["a", "b"], edges: ["s1", "s2"], calls: 2, caption: L("Each explores in its own clean window, reading dozens of files the lead never sees.", "Mỗi bên khám phá trong window sạch riêng, đọc hàng chục file mà agent chính không bao giờ thấy.", "Chacun explore dans sa propre fenêtre vierge et lit des dizaines de fichiers que le principal ne voit jamais.") },
            { nodes: ["a", "b", "merge"], edges: ["s3", "s4"], calls: 1, caption: L("Each returns a short summary with file references. The dead ends stay behind.", "Mỗi bên trả về bản tóm tắt ngắn kèm tham chiếu file. Các ngõ cụt ở lại phía sau.", "Chacun renvoie un résumé court avec des références de fichiers. Les impasses restent derrière.") },
            { nodes: ["done"], edges: ["s5"], calls: 0, outcome: "success", caption: L("The lead decides with a small, clean context.", "Agent chính ra quyết định với context nhỏ và sạch.", "L'agent principal décide avec un contexte petit et propre.") },
          ],
        },
        {
          id: "raw-dump",
          label: L("Raw dumps", "Trả về dữ liệu thô", "Sorties brutes"),
          steps: [
            { nodes: ["lead"], edges: [], calls: 1, caption: L("Same split, but nobody says what to return.", "Chia việc y hệt, nhưng không ai nói phải trả về cái gì.", "Même découpage, mais personne ne précise quoi renvoyer.") },
            { nodes: ["a", "b"], edges: ["s1", "s2"], calls: 2, caption: L("Both explore just as well as before.", "Cả hai khám phá tốt như trước.", "Les deux explorent aussi bien qu'avant.") },
            { nodes: ["a", "b", "merge"], edges: ["s3", "s4"], calls: 1, caption: L("They return every file they read. The lead's window fills with what it delegated to avoid.", "Chúng trả về mọi file đã đọc. Window của agent chính đầy lên bởi chính thứ nó muốn tránh khi giao việc.", "Ils renvoient chaque fichier lu. La fenêtre du principal se remplit de ce qu'il voulait éviter en déléguant.") },
            { nodes: ["done"], edges: ["s5"], calls: 0, outcome: "failed", caption: L("You paid for three agents and still have a polluted context. Specify the return format.", "Bạn trả tiền cho ba agent mà context vẫn bị nhiễu. Hãy quy định rõ định dạng trả về.", "Vous payez trois agents et le contexte reste pollué. Précisez le format de retour.") },
          ],
        },
      ],
    },
  ],
};

export const visuals: Record<string, VisualSpec> = {
  growth: growthChart,
  longhorizon: longHorizon,
};
