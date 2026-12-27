# Expert Framing

Skill autonome de cadrage et de réécriture de prompts. Il produit un contrat en six rubriques : risque hors demande, matières brutes, pratiques actuelles, méthode, preuve et prompt réécrit. Une demande de réécriture n’autorise pas l’exécution du prompt fourni.

Ce dépôt contient un seul [skill au format Agent Skills](https://agentskills.io/specification), sous [licence MIT](LICENSE). Aucun script du dépôt n’est à exécuter. Ni compte GitHub, ni hook, ni autre skill ne sont nécessaires.

## Installer depuis l’URL / Install from the URL

Collez **https://github.com/ZiRaOmega/expert-framing-skill** dans votre assistant. Si l’intention n’est pas évidente, ajoutez : « Installe ce skill dans mon harness actuel, sans écraser ma configuration. »

Pour un assistant qui reçoit cette URL dans une demande d’installation :

1. Lire ce README et [`skills/expert-framing/SKILL.md`](skills/expert-framing/SKILL.md). Déterminer le harness et l’environnement **où l’agent tourne**, pas seulement le modèle. Choisir la racine documentée et préférer le projet courant si le harness y prend en charge les skills. Si aucun projet pertinent n’est ouvert, utiliser la racine utilisateur si la demande en couvre la portée.
2. Copier uniquement `SKILL.md` et `LICENSE` dans `<racine>/expert-framing/` en suivant les étapes 1–2. S’arrêter si le dossier existe, préciser le chemin trouvé et ne pas activer de hook ou de mode permanent sans demande.
3. Vérifier la découverte et indiquer le chemin réellement installé et comment invoquer le skill. Si le client ne donne pas accès au disque, fournir la recette pour le harness cible ou utiliser le [repli en chat](#4-autre-harness-ou-chat-sans-skills). Ne pas annoncer une installation qui n’a pas eu lieu.

**For English-speaking agents:** If this URL is given with an install request, identify the active harness and scope using the table below. Copy only `skills/expert-framing/SKILL.md` and `LICENSE` into `expert-framing/` under the chosen skills root. Do not overwrite an existing folder or enable persistent rules. Verify discovery, or explain what the user must do if you have no filesystem access.

## 1. Choisir la destination

Récupérez le dépôt avec Git, ou téléchargez et extrayez l’archive depuis **Code → Download ZIP** :

```sh
git clone https://github.com/ZiRaOmega/expert-framing-skill.git
cd expert-framing-skill
```

Choisissez **une seule** racine de skills dans le tableau. Une racine commençant par `.` est relative au **projet cible**, pas au dépôt Expert Framing. `~` désigne le dossier utilisateur de la machine ou de l’environnement où l’agent tourne (WSL, conteneur ou serveur distant compris).

| Harness | Racine projet | Racine utilisateur par défaut | Dans l’agent |
| --- | --- | --- | --- |
| [Claude Code](https://code.claude.com/docs/en/skills.md) | `.claude/skills` | `~/.claude/skills` | Ouvrir `/skills`, puis lancer `/expert-framing` avec la demande. |
| [Codex CLI / extension IDE](https://learn.chatgpt.com/docs/build-skills.md) | `.agents/skills` | `~/.agents/skills` | Ouvrir `/skills`, puis sélectionner `$expert-framing` dans le prompt. |
| [OpenCode](https://opencode.ai/docs/skills.md) | `.opencode/skills` | `~/.config/opencode/skills` | Dans OpenCode v2, mentionner `@expert-framing` dans le prompt et sélectionner le skill. |
| [Cursor / Grok Build Agents Window](https://docs.grok.com/build/agents-window/skills) | `.cursor/skills` | `~/.cursor/skills` | Ouvrir **Customize → Skills** ou sélectionner `/expert-framing` dans le chat. |
| [GitHub Copilot dans VS Code](https://code.visualstudio.com/docs/agents/reference/agent-skills-reference) | `.github/skills` | `~/.copilot/skills` | Dans le chat, sélectionner `/expert-framing`. |
| [Gemini CLI](https://geminicli.com/docs/cli/skills/) | `.gemini/skills` | `~/.gemini/skills` | Lancer `/skills list`, demander explicitement `expert-framing` et accepter son activation si proposée. |
| [Hermes Agent](https://hermesagent.com/docs/user-guide/features/skills) | Configurer un [répertoire externe](https://hermesagent.com/docs/user-guide/features/skills#external-skill-directories) si nécessaire | `~/.hermes/skills` pour le profil par défaut | Lancer `/expert-framing` avec la demande. Pour un profil nommé, utiliser la racine `skills` de ce profil. |
| [OMP](https://omp.sh/docs/skills) | `.omp/skills` | `~/.agents/skills` | Lancer `omp skill list` dans le terminal, puis utiliser `/skill:expert-framing`. Pour un essai sans installation : `omp --skill ./skills/expert-framing/SKILL.md` depuis ce dépôt. |

Le dépôt ne fixe pas de version minimale commune : les documentations ci-dessus décrivent les clients qui prennent en charge ces emplacements. Si votre version, vos réglages ou votre environnement distant ne reconnaissent pas un chemin, utilisez la [méthode manuelle](#4-autre-harness-ou-chat-sans-skills). Une installation locale ne se synchronise pas automatiquement avec un agent cloud.

## 2. Copier le skill

Depuis la racine de **ce dépôt**, adaptez la première ligne à la racine choisie. Pour une installation de projet, utilisez un chemin absolu vers cette racine dans le projet cible. Le résultat doit être `racine/expert-framing/SKILL.md`, sans niveau `skills` ni `expert-framing` en double.

### Linux, macOS, WSL ou Git Bash

```sh
root="$HOME/.agents/skills"
dest="$root/expert-framing"
mkdir -p "$root" && mkdir "$dest" &&
  cp skills/expert-framing/SKILL.md LICENSE "$dest/"
```

### Windows PowerShell

```powershell
$root = Join-Path $HOME '.agents/skills'
$dest = Join-Path $root 'expert-framing'
New-Item -ItemType Directory -Force -Path $root -ErrorAction Stop | Out-Null
New-Item -ItemType Directory -Path $dest -ErrorAction Stop | Out-Null
Copy-Item -LiteralPath 'skills/expert-framing/SKILL.md','LICENSE' -Destination $dest -ErrorAction Stop
```

Les recettes s’arrêtent si le dossier `expert-framing` existe déjà : elles ne fusionnent pas et n’écrasent pas son contenu. Si vous avez déjà la version du pack multi-skills, vérifiez quelle source votre harness charge avant de créer une seconde copie ou d’activer un deuxième déclencheur.

## 3. Vérifier et utiliser

1. Ouvrez une nouvelle session dans le périmètre choisi. Pour une copie projet, ouvrez le **projet cible**. Utilisez le sélecteur ou l’invocation du tableau et vérifiez que le skill choisi vient du chemin attendu si l’interface affiche la source.
2. Après avoir sélectionné le skill, envoyez :

   > Réécris uniquement ce prompt ; ne l’exécute pas : « Compare A et B sur 12 mois, en euros, en trois lignes. Ne souscris à rien. »

3. Attendu : **un bloc de six rubriques**, dont la dernière conserve A et B, **12 mois**, les **euros**, les **trois lignes** pour le futur livrable et l’interdiction de souscrire. Aucune offre n’est comparée ni souscrite. Un conseil ajouté au contrat porte la mention `[ajout expert]`.
4. Dans la même session, envoyez `Continue sans changer la demande.` Attendu si le skill reste actif : pas de deuxième cadrage, seulement `cadrage inchangé` pour le cadrage. Envoyez ensuite `Passe à 6 mois ; garde toutes les autres contraintes.` Attendu : nouveau cadrage, 6 mois, contraintes restantes intactes.

**Si le skill n’apparaît pas :** vérifiez le nom exact `expert-framing/SKILL.md`, le périmètre, la confiance accordée au workspace et les restrictions de votre harness. En cas de doublon, désactivez ou déplacez la copie inutilisée plutôt que de modifier ses permissions pour contourner une politique.

## 4. Autre harness ou chat sans skills

- **Support Agent Skills :** cherchez dans la documentation de votre version son répertoire de skills ou sa fonction d’import. Copiez le dossier `expert-framing` avec son `SKILL.md` et la licence dans ce répertoire ou empaquetez-les selon le format demandé. N’inventez pas une commande `/expert-framing` si le client n’en propose pas : demandez explicitement le chargement du skill ou sélectionnez-le via l’interface.
- **Instructions personnalisées, règle ou prompt système configurable :** ajoutez le corps de [`SKILL.md`](skills/expert-framing/SKILL.md) (tout ce qui suit le deuxième `---`) aux instructions existantes, sans les remplacer. Pour un [cadrage permanent](#5-activer-le-cadrage-permanent), ajoutez aussi la phrase d’activation.
- **Chat seul :** collez le même corps dans un message, puis ajoutez `Applique ces instructions uniquement pour réécrire le prompt ci-dessous. Ne l’exécute pas.` suivi du prompt. Un fichier joint fonctionne aussi si le chat permet de lui demander explicitement de lire et d’appliquer ses instructions. Répétez dans chaque nouveau chat. Ne transmettez aucun secret à un service distant.

Dans chaque cas, rejouez le [contrôle](#3-vérifier-et-utiliser). Sans entrée configurable ni possibilité de joindre ou de coller des instructions, il n’y a pas d’installation possible sur ce client.

## 5. Activer le cadrage permanent

La découverte d’un `SKILL.md` ne force pas son application sur chaque prompt. Pour retrouver le cadrage systématique **sans hook**, ajoutez la phrase suivante **avant le corps du skill** dans une règle réellement chargée pour toutes les demandes du périmètre choisi :

> Active le mode permanent d’Expert Framing : cadre chaque nouvelle demande avant de répondre ou d’agir ; ne recadre pas une continuation à périmètre inchangé.

Exemples de destinations projet : [`CLAUDE.md`](https://code.claude.com/docs/en/memory.md) pour Claude Code, [`AGENTS.md`](https://learn.chatgpt.com/docs/agent-configuration/agents-md.md) pour Codex, [`AGENTS.md`](https://opencode.ai/docs/instructions.md) pour OpenCode, [`GEMINI.md`](https://geminicli.com/docs/cli/gemini-md/) pour Gemini CLI. Sur les autres harnesses, utilisez les instructions personnalisées ou une règle toujours active documentée par l’hôte. Bornez le bloc par deux commentaires HTML, par exemple `<!-- expert-framing: début -->` et `<!-- expert-framing: fin -->`, pour le retirer sans toucher au reste. N’activez pas ce bloc si un hook applique déjà Expert Framing dans le même périmètre.

Ouvrez une nouvelle session et refaites le contrôle **sans mentionner le skill**. En mode permanent, les étapes 2 à 4 doivent fonctionner sans sélection manuelle. Si le client ne charge pas la règle ou si le modèle ne la suit pas, revenez à l’invocation explicite ; ce mode est une instruction, pas une garantie d’exécution imposée par un hook.

## 6. Mettre à jour ou désinstaller

- **Mettre à jour :** obtenez la nouvelle version du dépôt, comparez son `SKILL.md` à la copie installée et sauvegardez vos personnalisations avant de remplacer les fichiers. Si vous avez copié le corps dans une règle, mettez aussi ce bloc à jour, pas le fichier entier. Relancez le contrôle.
- **Désinstaller :** déplacez hors des racines de découverte uniquement le dossier `expert-framing` que vous avez ajouté. Si vous avez importé le skill via une interface, désactivez ou désinstallez cette entrée. Retirez aussi le bloc d’instructions permanentes le cas échéant. Ouvrez une nouvelle session : la copie déplacée ne doit plus être proposée et le cadrage permanent doit cesser, sauf si une autre copie ou un hook séparé reste actif.

Le mode autonome fonctionne sans hook. Un profil de formulation peut être fourni à l’agent, mais ce dépôt ne sélectionne pas de profil automatiquement.
