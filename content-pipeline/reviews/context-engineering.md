# Review: Context Engineering: Spend Your Agent's Attention Wisely

- Slug: `context-engineering` · status: **draft** · created 2026-12-24 · provenance: lesson-generation-skill (candidate `2026-11-24-anthropic-context-engineering`)
- Length: VI 2628 words · EN 2064 words · FR 2338 words · ~17 min
- Visuals: `growth` (chart), `longhorizon` (flow)
- Automated gates: pass · 1 review flag(s) · 0 warning(s)

## Sources
- [Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents): Anthropic, Prithvi Rajasekaran, Ethan Dixon, Carly Ryan, Jeremy Hadfield, published 2025-09-29, checked 2026-12-24 (primary)

## Claims to check (30)
| | Claim | Source | Evidence |
|---|---|---|---|
| ✅ | Context is the set of tokens included when sampling from an LLM. | context-engineering | Context refers to the set of tokens included when sampling from a large-language model (LLM). |
| ✅ | Prompt engineering is about writing instructions; context engineering is about curating all tokens during inference. | context-engineering | Prompt engineering refers to methods for writing and organizing LLM instructions for optimal outcomes / the set of strategies for curating and maintaining the optimal set of tokens (information) during LLM inference |
| ✅ | Context state includes system instructions, tools, MCP, external data and message history. | context-engineering | (system instructions, tools, Model Context Protocol (MCP), external data, message history, etc) |
| ✅ | Curation happens each time we decide what to pass to the model. | context-engineering | the curation phase happens each time we decide what to pass to the model |
| ✅ | Context rot: recall accuracy decreases as the number of tokens grows; it emerges across all models, some degrading more gently. | context-engineering | as the number of tokens in the context window increases, the model’s ability to accurately recall information from that context decreases / this characteristic emerges across all models |
| ✅ | LLMs have an attention budget that every new token depletes by some amount. | context-engineering | Every new token introduced depletes this budget by some amount |
| ✅ | In a transformer every token can attend to every other, giving n² pairwise relationships. | context-engineering | This results in n² pairwise relationships for n tokens. |
| 🧮 | 10,000 tokens give 100 million pairs; 20,000 give 400 million. | ours | Our arithmetic from n²: 10,000² = 1e8 and 20,000² = 4e8. |
| ✅ | Models see shorter sequences more often in training than longer ones. | context-engineering | shorter sequences are typically more common than longer ones |
| ✅ | Degradation is a gradient, not a cliff: models stay capable but may be less precise at retrieval and long-range reasoning. | context-engineering | These factors create a performance gradient rather than a hard cliff / may show reduced precision for information retrieval and long-range reasoning |
| ✅ | Good context engineering finds the smallest set of high-signal tokens that maximizes the likelihood of the outcome. | context-engineering | find the smallest set of high-signal tokens that maximize the likelihood of your desired outcome |
| ✅ | System prompts should be at the right altitude, between brittle hardcoded logic and vague guidance. | context-engineering | hardcoding complex, brittle logic in their prompts / vague, high-level guidance that fails to give the LLM concrete signals |
| ✅ | Start with a minimal prompt on the best model, then add instructions and examples from observed failures; minimal is not necessarily short. | context-engineering | minimal does not necessarily mean short / It’s best to start by testing a minimal prompt with the best model available |
| ✅ | Bloated tool sets are one of the most common failure modes; if a human can't say which tool to use, an agent can't either. | context-engineering | One of the most common failure modes we see is bloated tool sets / If a human engineer can’t definitively say which tool should be used in a given situation, an AI agent can’t be expected to do better. |
| ✅ | Prefer a few diverse, canonical examples to a laundry list of edge cases. | context-engineering | teams will often stuff a laundry list of edge cases into a prompt / curate a set of diverse, canonical examples |
| ✅ | Agents are LLMs autonomously using tools in a loop. | context-engineering | LLMs autonomously using tools in a loop |
| ✅ | Just-in-time agents keep lightweight identifiers and load data at runtime with tools. | context-engineering | maintain lightweight identifiers (file paths, stored queries, web links, etc.) and use these references to dynamically load data into context at runtime using tools |
| ✅ | Folder hierarchies, names and timestamps are signals for the agent. | context-engineering | Folder hierarchies, naming conventions, and timestamps all provide important signals |
| ✅ | Runtime exploration is slower than pre-computed retrieval, and an unguided agent can waste context. | context-engineering | runtime exploration is slower than retrieving pre-computed data / an agent can waste context by misusing tools, chasing dead-ends, or failing to identify key information |
| ✅ | Claude Code is hybrid: CLAUDE.md goes in up front, glob and grep fetch files just in time. | context-engineering | CLAUDE.md files are naively dropped into context up front, while primitives like glob and grep allow it to navigate its environment and retrieve files just-in-time |
| ✅ | Windows of all sizes will likely remain subject to context pollution for the foreseeable future. | context-engineering | context windows of all sizes will be subject to context pollution and information relevance concerns |
| ✅ | Compaction summarizes a conversation nearing the limit and starts a new window with the summary. | context-engineering | taking a conversation nearing the context window limit, summarizing its contents, and reinitiating a new context window with the summary |
| ✅ | Claude Code's compaction keeps architectural decisions, unresolved bugs and implementation details, and continues with the five most recently accessed files. | context-engineering | The model preserves architectural decisions, unresolved bugs, and implementation details / this compressed context plus the five most recently accessed files |
| ✅ | Overly aggressive compaction loses subtle context; tune for recall first, then precision. | context-engineering | overly aggressive compaction can result in the loss of subtle but critical context / Start by maximizing recall / then iterate to improve precision |
| ✅ | Tool result clearing is one of the safest, lightest-touch forms of compaction. | context-engineering | One of the safest lightest touch forms of compaction is tool result clearing |
| ✅ | Structured note-taking persists notes outside the window and pulls them back later, e.g. a NOTES.md file. | context-engineering | the agent regularly writes notes persisted to memory outside of the context window / your custom agent maintaining a NOTES.md file |
| ✅ | Claude playing Pokémon reads its own notes after context resets and continues multi-hour sequences. | context-engineering | After context resets, the agent reads its own notes and continues multi-hour training sequences or dungeon explorations. |
| ✅ | A sub-agent may use tens of thousands of tokens but returns a summary, often 1,000–2,000 tokens. | context-engineering | using tens of thousands of tokens or more, but returns only a condensed, distilled summary of its work (often 1,000-2,000 tokens) |
| ✅ | Compaction suits back-and-forth, notes suit iterative work with milestones, multi-agent suits parallel research. | context-engineering | Compaction maintains conversational flow for tasks requiring extensive back-and-forth / Note-taking excels for iterative development with clear milestones / complex research and analysis where parallel exploration pays dividends |
| 🧮 | Context size over 40 steps under four strategies (e.g. about 190k vs 50k tokens with 4k-token results). | ours | Our arithmetic, computed in visuals.ts from the parameters shown under the chart. Illustrative, not a measurement. No unit test yet: scheduled runs may not edit tests. |

## Needs a human decision
- [ ] status is draft: visible in dev/preview only until published

## Errors
- none

## Warnings
- none

## Reviewer checklist
See `content-pipeline/REVIEW.md`. Tick each item, resolve every ⚠️ claim (verify and set `status: "verified"` with evidence, or remove/rewrite the claim), then run `npm run content:publish -- context-engineering`.
