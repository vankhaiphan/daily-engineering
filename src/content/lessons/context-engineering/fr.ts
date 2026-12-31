import type { LessonBody } from "@/content/schema";
import { codeFor } from "./code";

const SRC = "context-engineering";
const code = codeFor("fr");

export const fr: LessonBody = {
  title: "Context engineering : bien dépenser l'attention de votre agent",
  subtitle:
    "Pourquoi une fenêtre de contexte plus remplie peut rendre un agent moins bon, et quatre outils pour le garder concentré : récupération juste-à-temps, compaction, notes et sous-agents.",
  hook: "À l'étape 5, votre agent est affûté. À l'étape 40, il oublie une décision qu'il a prise lui-même. Le prompt n'a pas changé. Le contexte, si.",
  sections: [
    {
      id: "intro",
      kind: "intro",
      title: "L'agent qui a oublié sa propre décision",
      blocks: [
        { type: "p", text: "Vous demandez à un agent de migrer 30 services vers une nouvelle API. Très tôt, il décide, à juste titre, de ne pas toucher à la table billing. Pendant une heure, il lit des fichiers, lance des tests, modifie du code. Puis, à l'étape 40, il migre billing." },
        { type: "p", text: "Personne n'a changé le prompt. La décision est peut-être encore dans la conversation, enfouie sous des fichiers et des logs de tests. Le réflexe est d'écrire un prompt plus sévère ou de payer une fenêtre plus grande. L'équipe Applied AI d'Anthropic propose une autre question : quels tokens le modèle doit-il voir à cette étape ?" },
        { type: "p", text: "C'est le **context engineering** (l'ingénierie du contexte), sujet de leur article de septembre 2025, « Effective context engineering for AI agents ». Son principe directeur tient en une ligne :" },
        { type: "quote", text: "find the smallest set of high-signal tokens that maximize the likelihood of your desired outcome", translation: "trouver le plus petit ensemble de tokens à fort signal qui maximise la probabilité du résultat souhaité", sourceId: SRC },
        { type: "callout", tone: "insight", title: "À la fin, vous saurez", text: "Expliquer le context rot et le budget d'attention ; décider quoi charger d'emblée et quoi récupérer au bon moment ; choisir entre compaction, notes et sous-agents pour une tâche longue ; et repérer comment chaque technique échoue." },
      ],
    },
    {
      id: "intuition",
      kind: "concept",
      title: "Intuition : un bureau, pas un entrepôt",
      blocks: [
        { type: "p", text: "Imaginez un petit bureau devant de grandes archives. Vous travaillez bien quand il porte les trois documents utiles maintenant. Empilez-y tous les dossiers ouverts dans la journée : la bonne page est toujours là, mais vous ne la trouvez plus. Un bureau plus grand aide un temps, puis vous le remplissez aussi." },
        { type: "p", text: "Le **contexte**, c'est le bureau : tous les tokens fournis au modèle quand il génère sa prochaine sortie. C'est bien plus que votre prompt :" },
        {
          type: "list",
          items: [
            "**Prompt système** : les instructions.",
            "**Outils** : leurs définitions, plus tout ce qu'ils renvoient.",
            "**Données externes** : fichiers, documents, résultats de recherche.",
            "**Historique des messages** : tous les tours précédents, y compris les fausses pistes.",
          ],
        },
        { type: "callout", tone: "analogy", title: "Une distinction à retenir", text: "Le prompt engineering, c'est écrire de bonnes instructions. Le context engineering, c'est choisir tout ce que le modèle voit, et le refaire à chaque étape. Un prompt s'écrit une fois ; le contexte d'un agent est reconstruit à chaque appel." },
      ],
    },
    {
      id: "attention",
      kind: "deep-dive",
      title: "Pourquoi plus de contexte peut donner de moins bonnes réponses",
      blocks: [
        { type: "p", text: "Des benchmarks qui cachent un fait dans un long texte, puis le redemandent, ont révélé un effet appelé **context rot** (dégradation du contexte) : plus le nombre de tokens augmente, moins le modèle retrouve fidèlement l'information qui s'y trouve. Certains modèles se dégradent plus doucement que d'autres, mais selon l'article, l'effet apparaît chez tous." },
        { type: "p", text: "L'article parle d'un **budget d'attention** : chaque nouveau token en consomme un peu. Une des raisons est l'architecture. Dans un transformer, chaque token peut prêter attention à tous les autres : n tokens créent donc n² relations par paires. Notre calcul : 10 000 tokens donnent 100 millions de paires, et 20 000 en donnent 400 millions. Deux fois plus de texte, quatre fois plus de relations." },
        { type: "p", text: "L'entraînement joue aussi : les modèles voient en général plus de séquences courtes que de longues. Ils sont donc moins exercés aux dépendances qui traversent un très long contexte." },
        { type: "callout", tone: "warning", title: "Une pente, pas une falaise", text: "Rien ne casse à un nombre précis de tokens, et les modèles restent très capables sur de grandes longueurs. Ils peuvent simplement devenir moins précis pour retrouver un détail ou raisonner à distance. Le problème passe donc facilement inaperçu : aucune erreur ne s'affiche, les réponses sont juste un peu moins bonnes." },
      ],
    },
    {
      id: "anatomy",
      kind: "deep-dive",
      title: "Chaque élément doit mériter sa place",
      blocks: [
        { type: "p", text: "Commencez par ce qui est présent à chaque appel. Le gaspillage, ici, se paie à chaque étape." },
        {
          type: "table",
          caption: "Conseils tirés de l'article ; signaux d'alerte formulés par nous.",
          columns: ["Élément", "À viser", "Signal d'alerte"],
          rows: [
            ["Prompt système", "La bonne altitude : assez précis pour guider, assez souple pour laisser juger", "Un labyrinthe de if/else, ou « sois utile et professionnel »"],
            ["Outils", "Un petit ensemble, peu de recouvrement, des résultats économes en tokens", "Deux outils capables de répondre à la même demande"],
            ["Exemples", "Quelques cas canoniques et variés", "La liste interminable de tous les cas limites signalés"],
          ],
        },
        { type: "p", text: "L'article propose un bon test pour les outils : si un ingénieur ne peut pas dire avec certitude quel outil convient à une situation, on ne peut pas attendre mieux d'un agent." },
        { type: "p", text: "Pour les prompts, partez d'une version minimale avec le meilleur modèle disponible, observez où elle échoue, puis ajoutez des instructions ou des exemples pour ces échecs. Minimal ne veut pas forcément dire court : l'agent a tout de même besoin d'assez d'informations pour se comporter comme vous le souhaitez." },
      ],
    },
    {
      id: "retrieval",
      kind: "deep-dive",
      title: "Charger maintenant, ou récupérer au bon moment ?",
      blocks: [
        { type: "p", text: "L'article définit simplement les agents : des LLM qui utilisent des outils en boucle, de façon autonome. Cette boucle vous donne un choix : récupérer les données utiles avant l'exécution du modèle, ou laisser l'agent aller les chercher quand il en a besoin." },
        { type: "p", text: "Avec la récupération **juste-à-temps** (just in time), le contexte ne contient que des références légères, comme des chemins de fichiers, des requêtes enregistrées ou des liens, et l'agent charge le contenu avec ses outils. Vous travaillez ainsi vous aussi : vous ne mémorisez pas la base de code, vous savez où trouver les choses. Les références sont elles-mêmes informatives. Un fichier `test_utils.py` dans `tests/` suggère un autre rôle que le même nom dans `src/core_logic/`." },
        { type: "p", text: "Ce n'est pas gratuit. Explorer à l'exécution est plus lent que lire des données précalculées, et un agent sans bons outils ni consignes peut gaspiller son contexte dans des impasses. Beaucoup de systèmes combinent donc les deux. L'exemple de l'article est Claude Code : les fichiers `CLAUDE.md` entrent d'emblée dans le contexte, tandis que `glob` et `grep` trouvent les autres fichiers à la demande." },
        { type: "callout", tone: "example", title: "Une règle simple (la nôtre)", text: "Chargez d'emblée ce qui est petit, stable et presque toujours utile. Récupérez au bon moment ce qui est volumineux, change souvent ou ne sert que parfois." },
      ],
    },
    {
      id: "growth",
      kind: "explore",
      title: "Regardez le contexte grossir",
      blocks: [
        { type: "p", text: "Même avec une bonne récupération, une tâche longue accumule de l'historique. Ce graphique suit un agent pendant 40 étapes selon quatre stratégies. Déplacez le curseur, puis passez des outils verbeux aux outils sobres." },
        { type: "interactive", widget: "chart", ref: "growth" },
        { type: "p", text: "Trois choses à remarquer. **Tout garder** croît en ligne droite, jusqu'à environ 190k tokens avec des outils verbeux. **Effacer les anciens résultats d'outils** suffit à redescendre vers 50k, car l'essentiel du volume est de la sortie brute que personne ne relira. La **compaction** dessine des dents de scie : ça monte, ça chute, ça remonte." },
        { type: "p", text: "Regardez maintenant les outils sobres. Tout garder s'arrête vers 70k et la compaction ne se déclenche jamais. Réduire ce qu'un outil renvoie est souvent l'amélioration la moins chère." },
        { type: "callout", tone: "warning", title: "Ce que le graphique ne montre pas", text: "La barre des sous-agents ne compte que l'agent principal. Les sous-agents lisent quand même tout ce contenu dans leurs propres fenêtres, et vous payez ces tokens. Les sous-agents isolent le contexte ; ils ne rendent pas le travail gratuit." },
      ],
    },
    {
      id: "long-horizon",
      kind: "deep-dive",
      title: "Trois façons de dépasser la limite de la fenêtre",
      blocks: [
        { type: "p", text: "Certaines tâches durent des heures et produisent plus de tokens qu'aucune fenêtre n'en contient. Attendre des fenêtres plus grandes est tentant, mais l'article prévoit que, quelle que soit leur taille, elles resteront sujettes à la pollution du contexte dans un avenir prévisible. Il décrit trois techniques :" },
        {
          type: "list",
          items: [
            "**Compaction** : résumer une conversation proche de la limite, puis continuer dans une nouvelle fenêtre qui commence par ce résumé.",
            "**Prise de notes structurée** : l'agent écrit régulièrement des notes hors de la fenêtre, par exemple dans un fichier `NOTES.md`, et les relit plus tard.",
            "**Sous-agents** : un agent principal délègue des tâches ciblées. Chaque sous-agent travaille dans une fenêtre vierge et ne renvoie qu'un résumé condensé, souvent de 1 000 à 2 000 tokens.",
          ],
        },
        { type: "p", text: "Chaque technique a une version qui marche et une version qui échoue en silence. Essayez les deux :" },
        { type: "interactive", widget: "flow", ref: "longhorizon" },
        { type: "p", text: "Un exemple marquant de prise de notes dans l'article : Claude qui joue à Pokémon. Après une réinitialisation du contexte, l'agent relit ses propres notes et reprend des séquences d'entraînement ou d'exploration de plusieurs heures." },
      ],
    },
    {
      id: "example",
      kind: "example",
      title: "Exemple concret : l'agent de migration",
      blocks: [
        { type: "p", text: "Revenons à nos 30 services. Cette esquisse reconstruit le contexte avant chaque appel au modèle. Elle applique d'abord la mesure la plus douce et garde le résumé en dernier recours." },
        { type: "code", language: "ts", code: code.build, caption: "Notre esquisse : effacer les anciens résultats à chaque appel ; compacter seulement au-delà d'un seuil." },
        { type: "p", text: "Remarquez qu'un résultat effacé conserve son chemin. Si l'agent a de nouveau besoin du fichier, il peut le relire : c'est la récupération juste-à-temps appliquée à son propre passé. L'article présente l'effacement des résultats d'outils comme l'une des formes de compaction les plus sûres et les plus légères." },
        { type: "p", text: "Quand la compaction se déclenche vraiment, son prompt décide de ce qui survit :" },
        { type: "code", language: "text", code: code.prompt, caption: "Notre prompt de compaction. La dernière ligne privilégie le rappel." },
        { type: "p", text: "Cela suit l'approche que l'article décrit pour Claude Code : préserver les décisions d'architecture, les bugs non résolus et les détails d'implémentation, jeter les sorties d'outils redondantes, puis continuer avec le résumé et les cinq derniers fichiers consultés. Notre décision sur billing survit deux fois : dans le résumé et dans `NOTES.md`." },
      ],
    },
    {
      id: "tradeoffs",
      kind: "tradeoffs",
      title: "Modes d'échec, et quelle technique choisir",
      blocks: [
        {
          type: "table",
          caption: "Cas d'usage tirés de l'article ; échecs et signaux formulés par nous.",
          columns: ["Technique", "Idéale pour", "Comment elle échoue", "Comment le voir"],
          rows: [
            ["Compaction", "Les longues conversations avec beaucoup d'échanges", "Un détail subtil se perd dans le résumé", "L'agent rouvre ou contredit une décision déjà prise"],
            ["Notes", "Le travail itératif avec des jalons clairs", "Les notes sont périmées ou jamais relues", "Du travail terminé est refait après une réinitialisation"],
            ["Sous-agents", "La recherche qui se découpe en parties parallèles", "Des sorties brutes reviennent, ou les parties dépendent les unes des autres", "Le contexte du principal est aussi gros qu'avant"],
            ["Récupération juste-à-temps", "Les données volumineuses ou très changeantes", "L'agent s'égare dans des impasses", "Beaucoup de recherches, peu de lectures utiles"],
          ],
        },
        { type: "p", text: "La compaction est la plus délicate à régler, car ce qu'elle perd ne compte souvent que bien plus tard. L'article conseille de tester le prompt de compaction sur des traces d'agent complexes : d'abord maximiser le **rappel**, pour capturer tout ce qui est pertinent, puis améliorer la **précision** en retirant le superflu." },
        { type: "p", text: "Ces techniques se combinent bien. Mais ajoutez-les une par une, quand vous constatez le problème qu'elles résolvent. Un agent de dix étapes avec des outils sobres n'en a peut-être besoin d'aucune." },
      ],
    },
    {
      id: "quiz",
      kind: "quiz",
      title: "Vérifiez votre compréhension",
      blocks: [
        {
          type: "quiz",
          questions: [
            {
              id: "q-window",
              prompt: "Votre agent rate des détails à la fin des tâches longues. Un collègue propose un modèle avec une fenêtre cinq fois plus grande, et rien d'autre. Quelle est la meilleure réponse ?",
              correctOptionId: "b",
              options: [
                { id: "a", text: "Bonne idée : les détails tiendront, donc ils seront trouvés", feedback: "Tenir dans la fenêtre ne veut pas dire être trouvé. Le rappel tend à baisser quand le contexte grossit : le même bruit dans une fenêtre plus grande peut toujours masquer le détail." },
                { id: "b", text: "Cela peut repousser la limite, mais le bruit reste : regardons d'abord ce qui remplit le contexte", feedback: "Exact. La ressource rare est l'attention, pas seulement la place. Trouvez ce qui occupe les tokens, souvent d'anciens résultats d'outils, et retirez-le." },
                { id: "c", text: "Inutile : au-delà d'une certaine longueur, les modèles cessent de fonctionner", feedback: "La dégradation est une pente, pas une falaise. Les modèles restent capables sur de grandes longueurs, mais peuvent être moins précis." },
              ],
            },
            {
              id: "q-first-step",
              prompt: "Une trace montre que 80 % du contexte est de la sortie brute d'outils appelés il y a longtemps. Qu'essayez-vous en premier ?",
              correctOptionId: "a",
              options: [
                { id: "a", text: "Effacer les anciens résultats d'outils en gardant une référence à chacun", feedback: "Oui. Cela vise directement le volume, le risque est faible, et l'agent peut récupérer un résultat si besoin." },
                { id: "b", text: "Résumer toute la conversation toutes les cinq étapes", feedback: "C'est plus lourd et plus risqué : chaque résumé peut perdre une décision. Commencez par la mesure la plus douce." },
                { id: "c", text: "Répartir le travail entre cinq sous-agents", feedback: "Cela peut isoler le contexte, mais ajoute de la coordination et du coût à un problème qu'un simple nettoyage résout." },
              ],
            },
            {
              id: "q-compaction",
              prompt: "Après une compaction, l'agent contredit une décision prise une heure plus tôt. Comment corriger le prompt de compaction ?",
              correctOptionId: "c",
              options: [
                { id: "a", text: "Demander un résumé plus court, pour que le modèle se concentre", feedback: "Plus court, il risque encore plus de perdre les détails subtils. C'est ici la cause, pas le remède." },
                { id: "b", text: "Supprimer la compaction et garder tout l'historique", feedback: "Vous atteindriez de nouveau la limite de la fenêtre, avec plus de bruit en chemin." },
                { id: "c", text: "Maximiser d'abord le rappel (décisions, raisons, bugs ouverts), puis élaguer à partir de traces réelles", feedback: "Correct. Capturez d'abord tout ce qui est pertinent, puis retirez le superflu. Noter les décisions clés ajoute un second filet de sécurité." },
              ],
            },
            {
              id: "q-subagents",
              prompt: "Qu'apporte surtout une architecture à sous-agents ?",
              correctOptionId: "b",
              options: [
                { id: "a", text: "Une consommation totale de tokens plus faible", feedback: "En général non. Chaque sous-agent peut utiliser des dizaines de milliers de tokens. L'économie est dans la fenêtre de l'agent principal, pas sur la facture." },
                { id: "b", text: "L'isolation : l'exploration détaillée reste hors du contexte de l'agent principal", feedback: "Exactement. Le principal reçoit des résumés condensés et garde son attention pour la synthèse." },
                { id: "c", text: "Une mémoire partagée, pour que tous les agents voient les mêmes détails", feedback: "C'est l'inverse : des fenêtres séparées et vierges. Si les parties ont sans cesse besoin des détails des autres, les sous-agents conviennent mal." },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "interview",
      kind: "interview",
      title: "Synthèse pour l'entretien",
      blocks: [
        {
          type: "interview",
          pitchTitle: "Votre réponse en 30 secondes",
          pitch: "Je traite le contexte comme un budget d'attention limité. Quand il grossit, le rappel tend à baisser : à chaque étape, je vise donc le plus petit ensemble de tokens à fort signal. Je garde un prompt système et des outils minimaux, je charge d'emblée les données petites et stables, et je laisse l'agent récupérer le reste au bon moment. Pour les tâches longues, j'efface d'abord les anciens résultats d'outils, puis j'ajoute une compaction réglée pour le rappel, des notes hors de la fenêtre pour les décisions et l'avancement, et des sous-agents quand la recherche se découpe en parties parallèles. J'ajoute chaque technique quand les traces montrent le problème qu'elle résout.",
          keyPointsTitle: "Points clés",
          keyPoints: [
            "Le contexte est tout ce que le modèle voit : prompt, outils, résultats, données et historique.",
            "Context rot : le rappel baisse quand les tokens augmentent. C'est une pente, pas une falaise.",
            "n tokens créent n² relations par paires : l'attention est plus diluée.",
            "Récupération hybride : l'essentiel stable d'emblée, le reste au bon moment grâce à des références.",
            "Tâches longues : effacer les résultats, compacter, prendre des notes, déléguer, selon le besoin.",
            "Les sous-agents isolent le contexte ; ils ne réduisent pas le travail total.",
          ],
          followUpsTitle: "Questions de suivi probables",
          followUps: [
            { question: "Une fenêtre d'un million de tokens ne rend-elle pas tout cela obsolète ?", answer: "Non. Elle repousse la limite, mais les tokens inutiles se disputent toujours l'attention, et vous les payez en coût et en latence à chaque appel. J'utiliserais cette place pour des données utiles, tout en continuant à trier." },
            { question: "Comment savoir si votre stratégie de contexte fonctionne ?", answer: "Je construirais des évals à partir de vraies tâches longues, en plaçant tôt des faits qui comptent tard. Puis je comparerais le taux de réussite, les tokens par tâche et le travail refait, avec et sans chaque technique, et je lirais les traces des échecs." },
            { question: "Quand éviteriez-vous les sous-agents ?", answer: "Quand les parties dépendent fortement les unes des autres, comme pour beaucoup de changements de code très couplés. La coordination et les détails perdus coûtent alors plus que ce que l'isolation rapporte. Un seul agent avec des notes est souvent plus simple." },
            { question: "RAG ou recherche agentique ?", answer: "Souvent les deux. La récupération précalculée est rapide et convient aux contenus stables. La recherche agentique convient aux données changeantes, ou aux questions où chaque découverte oriente la recherche suivante. Je commencerais par la plus simple qui passe les évals." },
          ],
        },
      ],
    },
    {
      id: "sources",
      kind: "sources",
      title: "Sources",
      blocks: [
        { type: "p", text: "Cette leçon est une explication originale. La citation est reproduite mot pour mot depuis la source ci-dessous. Le scénario de migration, l'analogie du bureau, le code, les schémas et le graphique (calculé à partir des paramètres indiqués dessous, pas mesuré) sont nos propres illustrations. Les réponses d'entretien aussi, et elles vont parfois au-delà de l'article." },
        { type: "sources" },
      ],
    },
  ],
};
