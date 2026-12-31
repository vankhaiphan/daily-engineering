import type { LessonBody } from "@/content/schema";
import { codeFor } from "./code";

const SRC = "context-engineering";
const code = codeFor("en");

export const en: LessonBody = {
  title: "Context Engineering: Spend Your Agent's Attention Wisely",
  subtitle:
    "Why a fuller context window can make an agent worse, and the four tools that keep it focused: just-in-time retrieval, compaction, notes and sub-agents.",
  hook: "At step 5 your agent is sharp. At step 40 it forgets a decision it made itself. The prompt didn't change. The context did.",
  sections: [
    {
      id: "intro",
      kind: "intro",
      title: "The agent that forgot its own decision",
      blocks: [
        { type: "p", text: "You ask an agent to migrate 30 services to a new API. Early on, it decides, correctly, not to touch the billing table. For an hour it reads files, runs tests and edits code. Then, at step 40, it migrates billing." },
        { type: "p", text: "Nobody changed the prompt. The decision may even still be in the conversation, buried under file dumps and test logs. The instinct is to write a sterner prompt or to buy a bigger window. Anthropic's Applied AI team argues for a different question: which tokens should the model see at this step?" },
        { type: "p", text: "That is **context engineering**, the subject of their September 2025 article “Effective context engineering for AI agents”. Its guiding principle fits in one line:" },
        { type: "quote", text: "find the smallest set of high-signal tokens that maximize the likelihood of your desired outcome", sourceId: SRC },
        { type: "callout", tone: "insight", title: "By the end you will be able to", text: "Explain context rot and the attention budget; decide what to load up front and what to fetch just in time; choose between compaction, notes and sub-agents for a long task; and spot the failure mode of each." },
      ],
    },
    {
      id: "intuition",
      kind: "concept",
      title: "Intuition: a desk, not a warehouse",
      blocks: [
        { type: "p", text: "Picture a small desk in front of a large archive. You work well when the desk holds the three documents you need now. Pile on every folder you opened today and the right page is still there, but you no longer find it. A bigger desk helps for a while, then you fill that one too." },
        { type: "p", text: "The **context** is the desk: all the tokens included when the model generates its next output. That is much more than your prompt:" },
        {
          type: "list",
          items: [
            "**System prompt**: the instructions.",
            "**Tools**: their definitions, plus everything they return.",
            "**External data**: files, documents, search results.",
            "**Message history**: every previous turn, including the wrong turns.",
          ],
        },
        { type: "callout", tone: "analogy", title: "One distinction to remember", text: "Prompt engineering is writing good instructions. Context engineering is choosing everything the model sees, again at every step. You write a prompt once; an agent's context is rebuilt on each call." },
      ],
    },
    {
      id: "attention",
      kind: "deep-dive",
      title: "Why more context can mean worse answers",
      blocks: [
        { type: "p", text: "Benchmarks that hide one fact in a long text and ask for it back revealed an effect called **context rot**: as the number of tokens grows, the model recalls information from that context less accurately. Some models degrade more gently than others, but the article says the effect emerges across all of them." },
        { type: "p", text: "The article describes this as an **attention budget**: every new token uses up a little of it. One reason is the architecture. In a transformer, every token can attend to every other token, so n tokens create n² pairwise relationships. Our arithmetic: 10,000 tokens make 100 million pairs, and doubling to 20,000 makes 400 million. Twice the text, four times the relationships." },
        { type: "p", text: "Training matters too: models typically see more short sequences than long ones, so they have less practice with dependencies that span a very long context." },
        { type: "callout", tone: "warning", title: "A slope, not a cliff", text: "Nothing breaks at a precise token count, and models stay highly capable at long lengths. They may simply become less precise at finding details and reasoning across distance. That makes the problem easy to miss: no error is raised, the answers just get a little worse." },
      ],
    },
    {
      id: "anatomy",
      kind: "deep-dive",
      title: "Making each part earn its place",
      blocks: [
        { type: "p", text: "Start with what is present in every call. Waste here is paid for at every step." },
        {
          type: "table",
          caption: "Advice from the article; warning signs phrased by us.",
          columns: ["Part", "Aim for", "Warning sign"],
          rows: [
            ["System prompt", "The right altitude: specific enough to guide, flexible enough to leave judgment", "A maze of if/else rules, or “be helpful and professional”"],
            ["Tools", "A small set with little overlap and token-efficient results", "Two tools that could both answer the same request"],
            ["Examples", "A few diverse, canonical cases", "A laundry list of every edge case ever reported"],
          ],
        },
        { type: "p", text: "The article offers a good test for tools: if a human engineer can't say for certain which tool fits a situation, an agent can't be expected to do better." },
        { type: "p", text: "For prompts, begin with a minimal version on the best model available, watch where it fails, and add instructions or examples for those failures. Minimal doesn't necessarily mean short: the agent still needs enough information to behave as you want." },
      ],
    },
    {
      id: "retrieval",
      kind: "deep-dive",
      title: "Load it now, or fetch it just in time?",
      blocks: [
        { type: "p", text: "The article defines agents simply: LLMs autonomously using tools in a loop. That loop gives you a choice. You can retrieve relevant data before the model runs, or let the agent fetch it when it needs it." },
        { type: "p", text: "With **just-in-time** retrieval, the context holds lightweight references, such as file paths, stored queries or links, and the agent loads the content through tools. It is how you work: you don't memorize the codebase, you remember where things are. The references carry information too. A file named `test_utils.py` under `tests/` suggests a different purpose from the same name under `src/core_logic/`." },
        { type: "p", text: "It isn't free. Exploring at runtime is slower than reading precomputed data, and an agent without good tools and guidance can waste context on dead ends. So many systems mix both. The article's example is Claude Code: `CLAUDE.md` files go into the context up front, while `glob` and `grep` find other files on demand." },
        { type: "callout", tone: "example", title: "A rule of thumb (ours)", text: "Load up front what is small, stable and needed almost every time. Fetch just in time what is large, changes often, or is needed only sometimes." },
      ],
    },
    {
      id: "growth",
      kind: "explore",
      title: "Watch the context grow",
      blocks: [
        { type: "p", text: "Even with good retrieval, a long task accumulates history. This chart follows one agent for 40 steps under four strategies. Move the slider, then switch from verbose tools to lean ones." },
        { type: "interactive", widget: "chart", ref: "growth" },
        { type: "p", text: "Three things to notice. **Keeping everything** grows in a straight line, up to about 190k tokens with verbose tools. **Clearing old tool results** alone brings that down to about 50k, because most of the bulk is raw output that nobody will read again. **Compaction** draws a sawtooth: it climbs, drops, and climbs again." },
        { type: "p", text: "Now look at lean tools. Keeping everything ends near 70k and compaction never fires. Trimming what a tool returns is often the cheapest improvement available." },
        { type: "callout", tone: "warning", title: "What the chart doesn't show", text: "The sub-agent bar counts only the lead agent. The sub-agents still read all that material in their own windows, and you pay for those tokens. Sub-agents isolate context; they don't make the work free." },
      ],
    },
    {
      id: "long-horizon",
      kind: "deep-dive",
      title: "Three ways past the window limit",
      blocks: [
        { type: "p", text: "Some tasks run for hours and produce more tokens than any window holds. Waiting for larger windows is tempting, but the article expects windows of all sizes to suffer from context pollution for the foreseeable future. It describes three techniques:" },
        {
          type: "list",
          items: [
            "**Compaction**: summarize a conversation that is nearing the limit, then continue in a new window that starts with the summary.",
            "**Structured note-taking**: the agent regularly writes notes outside the window, for example in a `NOTES.md` file, and reads them back later.",
            "**Sub-agents**: a lead agent delegates focused tasks. Each sub-agent works in a clean window and returns only a distilled summary, often 1,000 to 2,000 tokens.",
          ],
        },
        { type: "p", text: "Each technique has a version that works and one that fails quietly. Play both:" },
        { type: "interactive", widget: "flow", ref: "longhorizon" },
        { type: "p", text: "A memorable example of notes from the article: Claude playing Pokémon. After its context is reset, the agent reads its own notes and carries on with training or exploration that lasts for hours." },
      ],
    },
    {
      id: "example",
      kind: "example",
      title: "A worked example: the migration agent",
      blocks: [
        { type: "p", text: "Back to our 30 services. This sketch rebuilds the context before every model call. It applies the gentlest measure first and keeps summarization as the last resort." },
        { type: "code", language: "ts", code: code.build, caption: "Our sketch: clear old results on every call; compact only past a threshold." },
        { type: "p", text: "Notice that a cleared result keeps its path. If the agent needs the file again, it can read it again: just-in-time retrieval applied to its own past. The article calls tool result clearing one of the safest, lightest-touch forms of compaction." },
        { type: "p", text: "When compaction does run, its prompt decides what survives:" },
        { type: "code", language: "text", code: code.prompt, caption: "Our compaction prompt. The last line favors recall." },
        { type: "p", text: "This follows the approach the article describes for Claude Code: preserve architectural decisions, unresolved bugs and implementation details, discard redundant tool output, then continue with the summary plus the five most recently accessed files. Our billing decision survives twice: in the summary, and in `NOTES.md`." },
      ],
    },
    {
      id: "tradeoffs",
      kind: "tradeoffs",
      title: "Failure modes, and which technique to choose",
      blocks: [
        {
          type: "table",
          caption: "Best fit from the article; failure modes and signals phrased by us.",
          columns: ["Technique", "Best for", "How it fails", "How you notice"],
          rows: [
            ["Compaction", "Long back-and-forth conversations", "A subtle detail is lost in the summary", "The agent reopens or contradicts a settled decision"],
            ["Notes", "Iterative work with clear milestones", "Notes go stale or are never read", "Finished work is repeated after a reset"],
            ["Sub-agents", "Research that splits into parallel parts", "Raw dumps come back, or parts depend on each other", "The lead's context is as large as before"],
            ["Just-in-time retrieval", "Large or fast-changing data", "The agent wanders through dead ends", "Many searches, few useful reads"],
          ],
        },
        { type: "p", text: "Compaction is the riskiest to tune, because what it loses often matters only much later. The article's advice is to test the compaction prompt on complex agent traces: first maximize **recall**, so that everything relevant is captured, then improve **precision** by removing what is superfluous." },
        { type: "p", text: "These techniques combine well. But add them one at a time, when you see the problem they solve. A ten-step agent with lean tools may need none of them." },
      ],
    },
    {
      id: "quiz",
      kind: "quiz",
      title: "Check your understanding",
      blocks: [
        {
          type: "quiz",
          questions: [
            {
              id: "q-window",
              prompt: "Your agent misses details late in long tasks. A teammate proposes a model with a window five times larger, and nothing else. What is the best reply?",
              correctOptionId: "b",
              options: [
                { id: "a", text: "Good idea: the details will fit, so they will be found", feedback: "Fitting is not the same as being found. Recall tends to drop as context grows, so the same noise in a larger window can still hide the detail." },
                { id: "b", text: "It may delay the limit, but the noise stays: first look at what fills the context", feedback: "Right. The scarce resource is attention, not only space. Find what takes up the tokens, often old tool results, and remove it." },
                { id: "c", text: "Pointless: models stop working beyond a certain length", feedback: "Degradation is a slope, not a cliff. Models remain capable at long lengths, just potentially less precise." },
              ],
            },
            {
              id: "q-first-step",
              prompt: "A trace shows that 80% of the context is raw output from tools called long ago. What do you try first?",
              correctOptionId: "a",
              options: [
                { id: "a", text: "Clear the old tool results and keep a reference to each", feedback: "Yes. It targets the bulk directly, carries little risk, and the agent can fetch a result again if needed." },
                { id: "b", text: "Summarize the whole conversation every five steps", feedback: "That is heavier and riskier: each summary can lose a decision. Start with the gentler measure." },
                { id: "c", text: "Split the work across five sub-agents", feedback: "That can isolate context, but it adds coordination and cost to a problem that a simple cleanup solves." },
              ],
            },
            {
              id: "q-compaction",
              prompt: "After compaction, the agent contradicts a decision made an hour earlier. How do you fix the compaction prompt?",
              correctOptionId: "c",
              options: [
                { id: "a", text: "Ask for a shorter summary, so the model focuses", feedback: "Shorter makes it more likely that subtle details disappear. That is the cause here, not the cure." },
                { id: "b", text: "Remove compaction and keep the full history", feedback: "You would hit the window limit again, with more noise on the way there." },
                { id: "c", text: "Maximize recall first (decisions, reasons, open bugs), then trim using real traces", feedback: "Correct. Capture everything relevant first, then remove the superfluous. Writing key decisions to notes adds a second safety net." },
              ],
            },
            {
              id: "q-subagents",
              prompt: "What does a sub-agent architecture mainly buy you?",
              correctOptionId: "b",
              options: [
                { id: "a", text: "Lower total token usage", feedback: "Usually not. Each sub-agent may use tens of thousands of tokens. The saving is in the lead agent's window, not on the bill." },
                { id: "b", text: "Isolation: detailed exploration stays out of the lead agent's context", feedback: "Exactly. The lead receives distilled summaries and keeps its attention for synthesis." },
                { id: "c", text: "Shared memory, so all agents see the same details", feedback: "It is the opposite: separate, clean windows. If the parts need each other's details constantly, sub-agents are a poor fit." },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "interview",
      kind: "interview",
      title: "Interview summary",
      blocks: [
        {
          type: "interview",
          pitchTitle: "Your 30-second answer",
          pitch: "I treat context as a limited attention budget. As it grows, recall tends to drop, so at each step I want the smallest set of high-signal tokens. I keep the system prompt and tools minimal, load small stable data up front, and let the agent fetch the rest just in time. For long tasks I clear old tool results first, then add compaction tuned for recall, notes outside the window for decisions and progress, and sub-agents when research splits into parallel parts. I add each one when traces show the problem it solves.",
          keyPointsTitle: "Key points",
          keyPoints: [
            "Context is everything the model sees: prompt, tools, results, data and history.",
            "Context rot: recall falls as tokens grow. It is a slope, not a cliff.",
            "n tokens create n² pairwise relationships, so attention is stretched thinner.",
            "Hybrid retrieval: stable essentials up front, the rest just in time through references.",
            "Long tasks: clear results, compact, take notes, delegate, in order of need.",
            "Sub-agents isolate context; they don't reduce the total work.",
          ],
          followUpsTitle: "Likely follow-up questions",
          followUps: [
            { question: "Doesn't a million-token window make this obsolete?", answer: "No. It moves the limit, but irrelevant tokens still compete for attention, and you pay for them in cost and latency on every call. I would use the space for useful data, and still curate." },
            { question: "How would you know your context strategy works?", answer: "I would build evals from long, real tasks, and plant facts early that matter late. Then I compare success rate, tokens per task and repeated work, with and without each technique, and read the traces of the failures." },
            { question: "When would you avoid sub-agents?", answer: "When the parts depend heavily on each other, as in many tightly coupled code changes. Coordination and lost details then cost more than the isolation gains. One agent with notes is often simpler." },
            { question: "RAG or agentic search?", answer: "Often both. Precomputed retrieval is fast and suits stable content. Agentic search suits data that changes, or questions where each finding shapes the next search. I would start with the simplest one that passes the evals." },
          ],
        },
      ],
    },
    {
      id: "sources",
      kind: "sources",
      title: "Sources",
      blocks: [
        { type: "p", text: "This lesson is an original explanation. The quote is reproduced verbatim from the source below. The migration scenario, the desk analogy, the code, the diagrams and the chart (computed from the parameters shown under it, not measured) are our own illustrations. So are the interview answers, which go beyond the article in places." },
        { type: "sources" },
      ],
    },
  ],
};
