# Roadmap — Calculateur de cuisson

Plan d'amélioration issu de l'analyse du code (septembre 2026). Rien n'est encore implémenté : ce document sert de liste de travail, à traiter phase par phase.

## Décisions prises

- **Poids en kilogrammes avec décimales.** Virgule et point acceptés indifféremment à la saisie.
- **Brotli sur nginx.** On reste sur nginx, pas de changement de serveur.
- **Traductions dans `public/translations`.** Chargées par HTTP, plus bundlées.
- **Moteur de stockage inchangé.** localStorage + synchronisation IndexedDB restent tels quels. Le store applicatif se branche dessus via un adaptateur, sans le remplacer.
- **Perte de données Safari iOS.** WebKit efface tout le stockage d'un site (localStorage et IndexedDB ensemble) après 7 jours sans interaction, sauf pour les web apps installées sur l'écran d'accueil. Les parades côté front sont l'installation guidée et l'export/import.

## Constats

Bugs et incohérences relevés :

- Le minuteur est perdu quand on passe sur l'onglet "Calcul rapide" (la vue cuisson est démontée).
- `min: 1` sur les poids alors que l'unité est le kg : 800 g impossible. Placeholder "500" incohérent avec l'unité.
- Le formulaire d'édition stocke poids et durée en chaînes (pas de `valueAsNumber`).
- `<input type="number">` refuse ou ignore la virgule selon le navigateur et la langue du système.
- Vite génère des `.br`, nginx ne sert que les `.gz` (`gzip_static`) et l'image `nginx:alpine` n'a pas le module brotli : les fichiers compressés ne sont jamais servis.
- Manifest PWA par défaut : nom "cuisine-calculateur-react", `lang: en`, couleur Vue, aucune icône. Pas de `apple-touch-icon`.
- `manualChunks` : `includes("react")` capture aussi react-i18next et react-hook-form, les chunks `i18n` et `forms` ne se forment pas comme prévu.
- Node : README 18+, CI 26, Dockerfile 20. pnpm 10 en CI/Docker, 12 en local.
- Environ 18 chaînes françaises en dur dans les composants (tout `CookingTimer`, toasts, "Chargement...", "Aucun résultat trouvé"), textes de notifications et formats de date hors i18n.
- Les traductions sont livrées deux fois : `import()` dynamique bundlé dans `dist/assets` et copie brute dans `dist/translations`.
- Langue non persistée, `<html lang>` jamais mis à jour.
- README : liens vers `docs/` supprimé, mention de date-fns non utilisé, lien vers copilot-instructions absent. Version `0.0.0` dans package.json alors que les tags vont jusqu'à v1.22.16.
- Le commentaire de `dependabot.yml` affirme que les actions sont épinglées par SHA, ce n'est pas le cas.
- Divers : 20 `console.*` hors logger, `window.confirm` pour fermer le timer, `tailwind.config.js` inutile en Tailwind 4, keyframe CSS jamais utilisée, `substr` déprécié, division par zéro non gérée dans le calcul rapide, règles Biome `useExhaustiveDependencies` et `useUniqueElementIds` désactivées.

## Phase 0 — Corrections rapides

Une seule PR, valeur immédiate.

- [ ] Saisie décimale : `type="text"` + `inputMode="decimal"`, parseur unique `parseDecimal` dans `lib/` acceptant `1,5`, `1.5` et les espaces, affichage via `Intl.NumberFormat` (`1,5 kg` en fr, `1.5 kg` en en). Appliqué aux poids, durées de référence et champs A/B/C/D. Côté react-hook-form, `setValueAs: parseDecimal` à la place de `valueAsNumber`.
- [ ] Poids en kg avec décimales, borne strictement positive, placeholders cohérents (`1,5`).
- [ ] Normalisation des données existantes à la lecture : chaînes converties en nombres.
- [ ] Brotli : stage de production sur `alpine` avec les paquets `nginx` et `nginx-mod-http-brotli`, `load_module` dans la conf, `brotli_static on` et `gzip_static on`. Vite génère `.br` (qualité 11) et `.gz` pour les assets hashés. Compression à la volée uniquement pour HTML et JSON.
- [ ] PWA installable : manifest complet (nom, description, `lang: fr`, couleurs, icônes 192/512 maskable, screenshots), `apple-touch-icon` et métas Apple pour l'écran d'accueil iOS, appel à `navigator.storage.persist()` au démarrage.
- [ ] Node 24 LTS aligné dans README, CI et Dockerfile. Champ `packageManager` dans package.json, corepack en Docker.
- [ ] Corriger ou supprimer `manualChunks` (tester `react-i18next` et `react-hook-form` avant `react`, ou laisser Vite décider).
- [ ] Nettoyage : `tailwind.config.js`, keyframe mort dans `CalculationHistory.css`, classes d'animation redéfinies dans `App.css`, `substr` remplacé par `crypto.randomUUID`, `console.*` remplacés par le logger.
- [ ] README à jour, un seul nom d'application partout (`app_title`, `index.html`, manifest, README).

## Phase 1 — Fondations

À faire avant toute nouvelle fonctionnalité.

- [ ] Store unique avec Zustand. Les composants s'abonnent au store au lieu de relire le stockage et de remonter des callbacks `onUpdate`. La persistance passe par un adaptateur qui appelle le moteur actuel (`storage.ts` + `storageSync.ts`), conservé tel quel. Cette isolation facilitera tout changement de persistance ultérieur.
- [ ] Schéma Zod versionné : validation à la lecture au lieu du cast `as T`, migration des anciennes données, gestion de `QuotaExceededError` et du mode privé Safari.
- [ ] Domaine pur dans `lib/` : `computeCookingDuration`, `solveCrossProduct` (division par zéro gérée), formats de durée, `parseDecimal`. Fonctions sans React, testées unitairement.
- [ ] Timer global : état dans le store avec timestamp de fin persisté. Survit au changement d'onglet, au rechargement de page et à la mise en veille de l'onglet (recalcul sur `visibilitychange`). Mini-timer dans le header quand il tourne.
- [ ] Routage avec react-router : URLs, bouton retour, liens partageables.
- [ ] Organisation par feature : `features/cooking`, `features/quick-calc`, `features/timer`, `shared/ui`. `ErrorBoundary` racine.
- [ ] Réactiver `useExhaustiveDependencies` et `useUniqueElementIds`, corriger les dépendances d'effets.
- [ ] TypeScript : cible ES2022, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`. Retirer `forwardRef` (React 19 passe `ref` en prop) et `React.FC`.
- [ ] Guide d'installation iOS intégré : iOS n'a pas d'invite d'installation, un écran explique Partager puis "Sur l'écran d'accueil" et rappelle que l'app installée conserve ses données.
- [ ] Export et import JSON de la liste de cuissons et de l'historique.

## Phase 2 — i18n

Peut avancer en parallèle de la Phase 1.

- [ ] `i18next-http-backend` sur `public/translations`, suppression de l'`import()` dynamique. JSON ajoutés au precache du service worker, paramètre de version dans l'URL pour invalider le cache à chaque déploiement.
- [ ] Migration de toutes les chaînes en dur, notifications et formats de date compris.
- [ ] `i18next-browser-languagedetector` : détection et persistance de la langue, mise à jour de `<html lang>`.
- [ ] Pluriels natifs i18next (`_one`, `_other`) à la place de "élément(s)".
- [ ] Formats via `Intl` : nombres, durées, dates relatives, sans branche FR/EN manuelle dans `dateUtils`.
- [ ] Clés typées via `import type` du JSON français (ne bundle rien), `i18next-parser` pour extraire les clés et détecter les orphelines.

## Phase 3 — Fonctionnalités

Par ordre de valeur.

- [ ] Cuissons par défaut au premier lancement (poulet, gigot, rôti de bœuf, etc.) et état vide qui guide l'utilisateur.
- [ ] Multi-timers nommés.
- [ ] Recharger un calcul depuis l'historique en un clic, recherche et filtre par type.
- [ ] Notifications via le service worker (fonctionnent onglet fermé), Wake Lock pendant la cuisson, choix du son.
- [ ] Convertisseur d'unités dans le calcul rapide : g/kg/oz, °C/°F/thermostat, cups/grammes.
- [ ] Partage d'un calcul par URL avec paramètres.
- [ ] Bannière d'installation PWA et indicateur hors-ligne.

## Phase 4 — Design et UX

- [ ] `Button` et `Input` avec `cva` + `tailwind-merge` : variantes sémantiques (primary, secondary, danger, ghost), fin des surcharges par `className`, retrait des marges intégrées dans `Input`.
- [ ] Tokens Tailwind 4 via `@theme` : couleurs sémantiques, échelle typographique, rayons. Bannir les `text-[11px]`.
- [ ] Mode sombre persisté, cohérent avec Sonner déjà en `theme="system"`.
- [ ] Mobile : tableau des cuissons en cartes sous `sm` (il force 540 px et scrolle horizontalement), navigation basse.
- [ ] Primitives accessibles pour combobox, dialogue de confirmation et tooltips (Base UI ou Radix via shadcn), fin de `window.confirm` et du combobox maison.
- [ ] `prefers-reduced-motion`, focus visibles, libellés de boutons icône traduits. Gros boutons et contrastes pensés pour des utilisateurs seniors.
- [ ] Optionnel : maquette des écrans revus avant implémentation.

## Phase 5 — Qualité et livraison

En continu.

- [ ] CI : étape `tsc` explicite, jobs séparés lint / test / build, upload de couverture, `knip` pour les dépendances mortes, `pnpm audit`.
- [ ] Tests : seuils de couverture relevés progressivement, `vitest-axe` sur les tests de composants (axe-core en matcher Vitest, règles de structure et ARIA ; le contraste ne tourne pas sous jsdom), Playwright avec `@axe-core/playwright` pour timer, hors-ligne PWA et changement de langue, Lighthouse CI.
- [ ] Déploiement : clé SSH à la place du mot de passe, actions GitHub épinglées par SHA (le commentaire du dependabot.yml le promet déjà), mise à jour de `appleboy/ssh-action` et `docker/build-push-action`, image taguée par SHA en plus de `latest`.
- [ ] release-please pour changelog et version alignée sur les tags.
- [ ] nginx sans root (utilisateur dédié dans l'image Alpine), en-têtes CSP et Permissions-Policy, labels OCI.
- [ ] `CLAUDE.md` court pour les conventions, CONTRIBUTING, README.

## Ordre recommandé

1. Phase 0 en une PR.
2. Phase 1 avant toute fonctionnalité : le store unique et le timer global débloquent le reste.
3. Phase 2 en parallèle de la Phase 1.
4. Phases 3 et 4 ensuite, au fil des besoins.
5. Phase 5 en continu.
