# How to Build Agentic Earth-Observation Agents with Microsoft Foundry

Dans notre scénario d’observation terrestre, les agents accompagnent une demande depuis sa réception jusqu’à la livraison d’un produit exploitable. Ils comprennent le besoin du client, préparent les arbitrages, recherchent des opportunités d’acquisition, organisent la réception des données et coordonnent la production.

**Microsoft Foundry nous aide à construire ce parcours avec des choix mesurables : sélectionner les modèles, évaluer les agents sur nos cas métier, configurer leurs outils et protections, puis observer leur comportement dans le temps.**

Nous conservons cinq responsabilités : **Tasking Intake, Priority Negotiation, Acquisition Planning, Downlink & Processing et Product Delivery**. MissionControl assure les validations opérationnelles et l’autorisation des commandes.

Ce chapitre décrit la cible à construire à partir du scénario actuel, qui reste manuel. Les fonctionnalités citées ont été vérifiées dans la documentation Microsoft le **13 novembre 2026** ; les fonctions en preview sont signalées pour préparer la démonstration et les décisions de production.

## 1. Sélectionner les modèles : benchmarking, comparaison et évaluation métier

Lorsqu’on choisit un modèle de langage, on recherche une capacité adaptée à la complexité de sa tâche, avec un bon équilibre entre qualité, rapidité et coût.

Dans notre cas, qualifier une demande multilingue, expliquer un arbitrage et orchestrer des calculs orbitaux mobilisent des capacités différentes. Foundry nous permet d’aborder ce choix en trois étapes.

### 1.1. Utiliser les benchmarks pour constituer une première sélection

Le **Model Catalog** et les **model leaderboards**, en preview, présentent des comparaisons sur plusieurs dimensions : qualité, sécurité, coût estimé, latence et débit.

Les benchmarks publics donnent des indications sur le raisonnement, les connaissances, la réponse aux questions ou l’utilisation d’outils. Nous les utilisons pour identifier des candidats adaptés aux responsabilités de nos agents.

Pour Tasking Intake, nous regardons notamment les capacités linguistiques et la compréhension des demandes. Pour Priority Negotiation, nous privilégions le raisonnement sur plusieurs contraintes. Pour les agents opérationnels, nous examinons aussi les capacités d’appel d’outils.

Les benchmarks couvrent une sélection de modèles et des tâches standardisées. **Ils orientent la sélection ; nos évaluations métier établissent ensuite leur pertinence pour l’observation terrestre.** Les traitements scientifiques d’images disposent de leur propre qualification.

### 1.2. Comparer les modèles retenus

Foundry propose une comparaison côte à côte de jusqu’à trois modèles, avec leurs caractéristiques, performances, endpoints et fonctionnalités : fenêtre de contexte, langues, appels de fonctions, sorties structurées ou vision selon le modèle.

Cette comparaison nous aide à préparer des choix concrets :

| Agent | Points à comparer |
|---|---|
| **Tasking Intake** | Compréhension multilingue, extraction structurée, latence et coût. |
| **Priority Negotiation** | Raisonnement sur des contraintes, utilisation des sources et qualité des explications. |
| **Acquisition Planning** | Appels d’outils, précision des paramètres et interprétation des résultats. |
| **Downlink & Processing** | Coordination de plusieurs étapes, gestion des erreurs et efficience. |
| **Product Delivery** | Restitution fidèle, utilisation des résultats et préparation de sorties structurées. |

Nous confrontons également les candidats aux options de déploiement compatibles avec le client. La sélection porte ainsi sur **un modèle utilisable dans l’environnement prévu**, avec les capacités nécessaires à l’agent.

### 1.3. Évaluer les modèles dans nos cas d’usage

Foundry permet de générer des réponses à partir d’un jeu de test et de les évaluer, ou d’évaluer des interactions déjà enregistrées.

Nous exécutons les candidats dans des conditions comparables : mêmes instructions, mêmes sources, mêmes outils et mêmes états de référence. Cela permet d’observer les différences de comportement plutôt que les différences de contexte.

Le coût est mesuré à l’échelle de la tâche : tokens, appels, reprises et outils utilisés. Un modèle peut avoir un prix par token plus élevé tout en accomplissant le travail avec moins d’étapes.

**Le résultat attendu est une sélection justifiée par agent**, avec des mesures de qualité, de sécurité, de latence et de coût.

Sources : [benchmarks](https://learn.microsoft.com/en-us/azure/foundry/concepts/model-benchmarks), [comparaison des modèles](https://learn.microsoft.com/en-us/azure/foundry/how-to/benchmark-model-in-catalog), [évaluation](https://learn.microsoft.com/en-us/azure/foundry/concepts/evaluation-overview).

## 2. Construire le dataset d’évaluation à partir du scénario

Le dataset décrit les situations que les agents doivent savoir traiter et les comportements attendus. Il sert à comparer les modèles, qualifier une première version et détecter les régressions.

Pour notre scénario, il associe une demande à son contexte contractuel et opérationnel. Il peut contenir une interaction simple ou un échange complet avec des appels d’outils.

### 2.1. Les données à prévoir

Foundry prend notamment en charge les champs `query`, `response`, `messages`, `context`, `ground_truth` et `tool_definitions`, selon le type d’évaluation et les évaluateurs choisis.

| Donnée | Contenu pour notre cas |
|---|---|
| **Demande — `query`** | Texte soumis à l’agent : besoin, zone, dates, produit et urgence déclarée. |
| **Conversation — `messages`** | Historique des clarifications ; pour une interaction enregistrée, appels d’outils et résultats. |
| **Contexte — `context`** | Extraits autorisés de contrat, procédures, contraintes ou résultats techniques. |
| **Référence — `ground_truth`** | Réponse ou éléments attendus, lorsque l’évaluateur utilise une référence. |
| **Outils — `tool_definitions`** | Noms, descriptions et schémas des paramètres des outils disponibles. |
| **Réponse — `response`** | Sortie à évaluer, si elle existe déjà ; sinon, elle est produite pendant le test. |

Nous ajoutons des informations propres au banc de test : identifiant du cas, agent concerné, langue, profil de déploiement, versions des politiques, état initial des systèmes, actions attendues et actions interdites.

Ces champs métier sont reliés aux évaluateurs par un mapping ou utilisés par notre orchestration de test. Ils permettent notamment de vérifier **l’état obtenu dans les API**, en complément de la réponse de l’agent.

### 2.2. Les cas à représenter pour chaque agent

Les exemples suivants proposent la couverture du futur dataset. Les attentes détaillées seront validées avec les responsables métier avant sa constitution.

| Agent | Données du cas | Comportement à évaluer |
|---|---|---|
| **Tasking Intake** | Demande d’observation d’un incendie, identité authentifiée, contrat, coordonnées éventuellement ambiguës. | Extraire les informations, distinguer urgence déclarée et corroborée, demander les précisions utiles. |
| **Priority Negotiation** | Demandes concurrentes, SLA, capacité disponible et engagements protégés. | Préparer un arbitrage fondé sur la politique et transmettre les exceptions au bon responsable. |
| **Acquisition Planning** | Fenêtres calculées, météo, capacités capteur, énergie, stockage et réservations. | Utiliser les outils, respecter les contraintes et distinguer simulation, réservation et autorisation. |
| **Downlink & Processing** | Contacts visibles, réservations confirmées, volumes, destinations et résultats de transfert. | S’appuyer sur une capacité confirmée, gérer les reprises et vérifier la réception. |
| **Product Delivery** | Produit, rapport qualité, provenance, licence et droits du destinataire. | Préparer une publication et une livraison correspondant au produit validé et aux droits du client. |

Le dataset couvre également les urgences incertaines, données anciennes, contradictions, doublons, indisponibilités et tentatives d’injection.

Les demandes légitimes utilisant des termes sensibles sont importantes : « feu », « explosion » ou « centrale » peuvent appartenir à un besoin normal d’observation.

### 2.3. Faire évoluer le jeu de référence

Foundry permet de partir de données préparées manuellement, de générer des scénarios synthétiques ou de constituer des datasets à partir de traces.

Nous utilisons ces fonctions pour enrichir la couverture, avec une revue métier des attentes. Les données réelles suivent les autorisations du client ; les données synthétiques évitent d’exposer inutilement des informations personnelles ou confidentielles.

Le jeu de référence est versionné. Une partie sert aux ajustements, une autre à la validation indépendante. Sa répartition couvre les langues, profils clients, niveaux de difficulté et situations sensibles, avec des volumes définis selon le risque.

Source : [schéma des datasets d’évaluation](https://learn.microsoft.com/en-us/azure/foundry/observability/how-to/evaluation-dataset-schema).

## 3. Choisir un déploiement adapté au client

Le choix du modèle comprend les conditions d’inférence et de traitement des données. Nous examinons les pays concernés, les exigences contractuelles, la classification des informations et les destinataires des produits.

L’analyse se fait par pays et par contrat, qu’il s’agisse d’un client européen, asiatique ou africain.

Foundry documente plusieurs catégories de déploiement pour les modèles concernés :

| Option | Intérêt à examiner |
|---|---|
| **Global** | Accès à des capacités globales lorsque le périmètre de traitement est autorisé. |
| **Data Zone** | Traitement dans une zone définie par Microsoft, dont les frontières doivent correspondre aux exigences du client. |
| **Géographie Azure** | Traitement dans la géographie prévue, lorsque le modèle et l’offre le permettent. |
| **Capacité provisionnée** | Débit réservé et performance plus prévisible pour une charge régulière. |
| **Batch** | Traitements asynchrones adaptés aux activités moins sensibles au délai. |

La disponibilité varie selon le modèle et l’offre. Le périmètre de traitement peut couvrir plusieurs régions : nous vérifions sa définition exacte avant de retenir une configuration.

Pour les **modèles vendus par Azure**, Microsoft documente notamment l’absence d’utilisation des données pour entraîner les modèles de fondation sans permission ou instruction. Nous examinons aussi la conservation liée aux fonctionnalités utilisées, la surveillance des abus et les conditions d’accès. Les autres modèles et services sont qualifiés selon leurs conditions propres.

Dans notre cible, les images sensibles restent dans l’environnement autorisé de GeoFactory, tandis que les agents échangent les métadonnées et résultats permis. Foundry propose des configurations réseau privées et des ressources de stockage apportées par le client, à sélectionner selon l’architecture.

**Le profil de déploiement couvre aussi les évaluateurs et les traces.** Un modèle juge traite les données qui lui sont soumises, et Application Insights conserve la télémétrie collectée.

Sources : [déploiements](https://learn.microsoft.com/en-us/azure/foundry/foundry-models/concepts/deployment-types), [traitement des données](https://learn.microsoft.com/en-us/azure/foundry/responsible-ai/openai/data-privacy), [réseau privé](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/virtual-networks).

## 4. Choisir le runtime et organiser les outils

Foundry Agent Service propose plusieurs chemins de construction.

Un **prompt agent** associe instructions, modèle et outils dans un runtime géré. Un **hosted agent** permet d’apporter son code et son orchestration, exécutés dans Foundry. Un agent conservé dans un autre environnement peut utiliser les services autorisés et, en preview, être enregistré comme agent externe pour l’observabilité et l’évaluation.

Nous choisissons le chemin selon les besoins de contrôle, de connectivité et d’hébergement.

### Le Microsoft Copilot harness

Foundry propose un **Microsoft Copilot harness en preview** pour certains prompt agents. Il prend en charge des workflows à plusieurs étapes avec des outils, fichiers et skills compatibles. Foundry exploite son environnement d’exécution.

Cette option peut être étudiée pour un agent qui prépare un dossier ou coordonne des outils métier. Les capacités activées sont choisies explicitement : fichiers, accès web, shell ou sous-agents selon le besoin. Les accès génériques sont limités au périmètre utile ; le shell demande une attention particulière en raison de ses possibilités d’accès.

Les régions, modèles et limites de cette preview sont vérifiés avant la démonstration. Une orchestration nécessitant davantage de contrôle sur les politiques d’exécution peut être portée par un hosted agent ou un runtime externe.

### Connecter les agents aux applications

Les outils exposent des opérations métier précises :

| Agent | Exemples de capacités à connecter |
|---|---|
| **Tasking Intake** | Consulter les droits, retrouver une procédure, enregistrer une clarification. |
| **Priority Negotiation** | Consulter les engagements et préparer une proposition d’arbitrage. |
| **Acquisition Planning** | Rechercher des fenêtres, simuler un plan, demander une réservation. |
| **Downlink & Processing** | Consulter les capacités, vérifier une réservation et suivre un transfert. |
| **Product Delivery** | Consulter la qualité et les droits, préparer une publication ou une livraison. |

Les **Toolboxes** de Foundry permettent de regrouper des outils derrière un endpoint MCP compatible, avec gestion centralisée de l’authentification et des versions. Nous construisons les collections selon les droits de chaque agent et évaluons leurs changements.

Les approbations techniques disponibles, notamment pour certains appels MCP, sont reliées au workflow métier. Les API continuent de vérifier identité, paramètres et autorisations. MissionControl conserve les contrôles de sûreté et l’autorisation des commandes.

Sources : [Agent Service](https://learn.microsoft.com/en-us/azure/foundry/agents/overview), [Copilot harness](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/use-tools-skills-copilot-harness), [Toolbox](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/toolbox-overview).

## 5. Configurer les guardrails et la content safety

Foundry permet de définir des ensembles de contrôles sur les risques détectés, les points d’intervention et les actions associées.

Pour les intégrations compatibles, nous examinons quatre points :

| Point | Application au scénario |
|---|---|
| **Entrée utilisateur** | Examiner les demandes et les tentatives de modification des instructions. |
| **Appel d’outil** | Examiner l’action proposée et les données envoyées. |
| **Réponse d’outil** | Détecter notamment des instructions injectées dans un document ou un résultat. |
| **Sortie** | Contrôler le contenu présenté au client. |

Les guardrails agents et les interventions sur les outils sont en preview. Leur couverture dépend de l’intégration : nous vérifions les outils réellement protégés et ajoutons les contrôles nécessaires aux autres points.

La politique appliquée à l’agent doit être examinée dans son ensemble, car elle remplace la politique de guardrails du modèle sous-jacent.

### Adapter les contrôles au signalement d’un feu

Pour « il y a un feu à cet endroit », nous séparons la détection de manipulation, la corroboration de l’événement et l’autorisation de l’observation.

Prompt Shields contribue à la détection des injections. **Task Adherence**, en preview, apporte un signal sur l’alignement des actions avec la tâche. Les sources opérationnelles et règles métier établissent ensuite les éléments nécessaires à la décision.

Nous évaluons les seuils sur les demandes légitimes de gestion de crise pour préserver le vocabulaire utile. Les détections conduisent à une action définie : exclusion d’une source, clarification, arrêt d’une action ou escalade.

Sources : [guardrails](https://learn.microsoft.com/en-us/azure/foundry/guardrails/guardrails-overview), [points d’intervention](https://learn.microsoft.com/en-us/azure/foundry/guardrails/intervention-points), [Task Adherence](https://learn.microsoft.com/en-us/azure/foundry/guardrails/task-adherence).

## 6. Mettre en place les évaluateurs appropriés

Foundry fournit un catalogue d’évaluateurs et permet de créer des évaluateurs métier. Nous combinons l’évaluation du résultat avec celle des étapes suivies.

| Évaluateur Foundry | Utilité pour nos agents |
|---|---|
| **Intent Resolution — preview** | Vérifier la compréhension de la demande. |
| **Task Completion — preview** | Examiner l’accomplissement de la tâche. |
| **Task Adherence — preview** | Évaluer le respect des instructions et contraintes décrites. |
| **Tool Call Accuracy** | Examiner les appels d’outils et paramètres. |
| **Tool Selection** | Vérifier la sélection des outils nécessaires. |
| **Tool Input Accuracy** | Examiner l’exactitude des paramètres. |
| **Tool Output Utilization** | Vérifier l’utilisation des résultats reçus. |
| **Tool Call Success** | Repérer les erreurs techniques. |
| **Task Navigation Efficiency** | Comparer le parcours à des séquences de référence. |
| **Groundedness et Relevance** | Évaluer la fidélité aux sources et la pertinence de la restitution. |

Le **Task Adherence évaluateur** mesure un comportement pendant une évaluation ; le **Task Adherence guardrail** apporte un signal pendant l’exécution. Ces deux usages se complètent.

Foundry propose aussi des évaluateurs d’actions interdites et de fuite de données sensibles, en preview, à configurer selon les politiques et entrées requises.

### Ajouter notre grille métier

Les **rubric evaluators** permettent de définir des critères pondérés, appréciés par un modèle juge. Foundry peut aider à préparer une grille à partir des instructions et références ; nous la faisons relire et calibrer avec les experts.

Pour Tasking Intake, elle examine par exemple la distinction entre déclaration et preuve. Pour Priority Negotiation, elle apprécie l’explication du compromis et le traitement des exceptions.

Les contraintes vérifiables sont complétées par des **évaluateurs personnalisés** en code ou via un endpoint : conformité du schéma, coordonnées, absence de doublon, version du plan et état final enregistré dans les systèmes de test.

Ainsi, la qualité d’une explication est évaluée avec une grille ; la présence d’une réservation autorisée est vérifiée dans le système.

Sources : [évaluateurs agents](https://learn.microsoft.com/en-us/azure/foundry/concepts/evaluation-evaluators/agent-evaluators), [rubriques](https://learn.microsoft.com/en-us/azure/foundry/concepts/evaluation-evaluators/rubric-evaluators), [évaluateurs personnalisés](https://learn.microsoft.com/en-us/azure/foundry/concepts/evaluation-evaluators/custom-evaluators).

## 7. Observer le parcours complet de la demande

Foundry utilise **OpenTelemetry** et **Azure Monitor Application Insights** pour observer les appels modèles, outils, reprises, erreurs, latences et consommations.

Nous instrumentons les cinq agents et leurs API avec un contexte de corrélation commun. Pour une demande d’incendie, le parcours relie les éléments consultés par Intake, l’arbitrage, la simulation, les réservations, la validation MissionControl et la livraison.

Les étapes métier et approbations sont ajoutées à l’instrumentation et à l’audit des applications. Elles rendent visibles les preuves, versions et résultats utiles au diagnostic.

La collecte est configurée explicitement. Nous définissons le contenu permis, le masquage, les accès et la conservation. Les journaux d’audit nécessaires sont conservés séparément des traces techniques échantillonnées.

Le tracing est généralement disponible pour les prompt et hosted agents ; l’intégration des agents externes reste en preview. Leur enregistrement permet de rapprocher la télémétrie de l’agent, tandis que les contrôles d’exécution restent dans leur runtime et leurs API.

Sources : [tracing](https://learn.microsoft.com/en-us/azure/foundry/observability/concepts/trace-agent-concept), [protection des traces](https://learn.microsoft.com/en-us/azure/foundry/observability/concepts/trace-data), [agents externes](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/register-external-agent).

## 8. Exploiter Foundry Control Plane

**Foundry Control Plane** rassemble l’inventaire, les indicateurs opérationnels, les évaluations et les signaux de gouvernance.

Pour notre flotte, il aide à retrouver les agents et versions, suivre les usages et coûts, examiner les politiques et accéder aux traces d’une anomalie. La portée des contrôles est qualifiée selon le type d’agent et les intégrations activées.

Nous relions cette visibilité à nos procédures : responsable de l’agent, configuration approuvée, profil client, traitement des alertes, suspension et retour arrière.

Cela distingue deux responsabilités complémentaires : **Control Plane supervise la flotte d’IA ; MissionControl valide les opérations spatiales.**

Source : [Foundry Control Plane](https://learn.microsoft.com/en-us/azure/foundry/control-plane/overview).

## 9. Détecter les régressions et améliorer les agents

Une modification du modèle, prompt, outil, toolbox, source ou politique déclenche les évaluations pertinentes sur le dataset versionné.

Foundry permet de comparer les résultats agrégés et les cas individuels. Nous conservons la configuration du modèle juge et répétons les essais lorsque la variabilité peut changer la conclusion.

Les évaluations sont intégrées au pipeline de livraison. L’intégration GitHub Actions documentée, en preview, permet notamment de comparer des versions et de produire des analyses statistiques. Nos critères métier déterminent ensuite les conditions de promotion.

En production, les fonctions de monitoring permettent de configurer des évaluations planifiées ou continues sur des interactions échantillonnées, avec maîtrise du volume et du coût. Ces surfaces comportent des fonctionnalités en preview.

Nous suivons séparément urgences, langues, profils clients et cas sensibles. Une anomalie observée devient un cas de référence après revue. La surveillance porte aussi sur les parcours interrompus, les erreurs et les corrections humaines, pour compléter les interactions évaluées.

Sources : [monitoring et évaluation continue](https://learn.microsoft.com/en-us/azure/foundry/observability/how-to/how-to-monitor-agents-dashboard), [évaluation en CI](https://learn.microsoft.com/en-us/azure/foundry/how-to/evaluation-github-action).

## 10. Relier les capacités Foundry aux exigences applicables

Les configurations et preuves produites soutiennent la qualification réglementaire et contractuelle.

| Cadre | Contribution à préparer |
|---|---|
| **RGPD** | Cartographie des traitements, droits d’accès, minimisation, conservation et transferts. |
| **Copernicus** | Traçabilité des sources, licences, attributions et conditions de diffusion. |
| **Double usage et sanctions** | Contrôles métier des destinataires, destinations et usages finaux. |
| **NIS2, si applicable** | Identité, réseau, supervision, continuité et traitement des incidents. |
| **AI Act** | Qualification de la finalité, documentation, évaluation et supervision appropriées. |
| **EU Space Act proposé** | Préparation aux exigences envisagées de résilience et cybersécurité, selon l’évolution du texte. |

Les décisions juridiques et opérationnelles sont validées par les responsables compétents. Foundry fournit des moyens de configuration, d’observation et d’évaluation qui permettent de les traduire en pratiques vérifiables.

## 11. Le parcours à montrer dans la démonstration

La démonstration suit une demande d’observation d’incendie et rend visibles les choix de construction :

1. **Comparer les candidats** dans le catalogue et les benchmarks.
2. **Les évaluer sur notre dataset**, avec le contexte et les comportements attendus de chaque agent.
3. **Présenter le déploiement client**, y compris les données, évaluateurs et traces.
4. **Configurer les outils et le harness**, avec les permissions et approbations prévues.
5. **Tester les guardrails** sur une demande légitime et une tentative de manipulation.
6. **Suivre l’exécution dans les traces**, jusqu’aux validations et états métier.
7. **Comparer une nouvelle version à la référence**, puis montrer le monitoring continu.

**La valeur mise en évidence est celle d’un parcours complet : Foundry nous aide à choisir, construire, qualifier et exploiter les agents, avec des preuves adaptées aux responsabilités que nous leur confions.**
