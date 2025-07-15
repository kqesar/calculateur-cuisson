# Copilot Instructions - Calculateur de Cuisson

## Vue d'ensemble du projet

Cette application est un **calculateur de temps de cuisson** développé en React avec TypeScript, utilisant Vite comme bundler et BiomeJS pour le linting/formatting. L'application permet de calculer le temps de cuisson des aliments en fonction de leur poids.

## Architecture du projet

### Structure des dossiers
```
src/
├── components/           # Composants réutilisables
│   ├── ui/              # Composants UI de base (Button, Input, ToastNotification)
│   ├── InformationRow.tsx
│   └── TableRowCreationCooking.tsx
├── interfaces/          # Types TypeScript
├── lib/                 # Utilitaires et helpers
├── pages/              # Pages/vues principales
├── store/              # Logique métier et gestion des données
└── main.tsx           # Point d'entrée
```

### Interfaces principales

**ICooking** : Interface principale représentant un type de cuisson
```typescript
interface ICooking {
  duration: number;  // Durée de cuisson en minutes
  weight: number;    // Poids de référence en kg
  name: string;      // Nom du type de cuisson (ex: "Poulet", "Porc")
}
```

### Composants clés

1. **CalculatorView** : Page principale contenant le tableau de gestion des cuissons et le calculateur
2. **InformationRow** : Ligne du tableau affichant/éditant une cuisson existante
3. **TableRowCreationCooking** : Formulaire pour créer une nouvelle cuisson
4. **CookingCalculation** : Interface de calcul du temps de cuisson
5. **ToastNotification** : Système de notifications toast

### Gestion des données

- **Stockage** : LocalStorage via `src/lib/storage.ts`
- **Clé de stockage** : `"cuissons"` contient un array d'objets `ICooking[]`
- **Store** : `src/store/useCookingList.ts` gère la logique métier

### Fonctionnalités principales

1. **CRUD des types de cuisson** :
   - Ajouter un nouveau type (nom, poids référence, durée)
   - Modifier un type existant
   - Supprimer un type

2. **Calcul de temps de cuisson** :
   - Sélection d'un type de cuisson
   - Saisie du poids à cuire
   - Calcul automatique : `(poids_à_cuire * durée_référence) / poids_référence`

3. **Interface utilisateur** :
   - Design responsive avec TailwindCSS
   - Notifications toast pour les actions
   - Validation des formulaires avec react-hook-form

## Standards de développement

### Outils de qualité
- **BiomeJS** : Linting et formatting (configuration dans `biome.json`)
- **TypeScript** : Typage strict
- **Vitest** : Tests unitaires
- **Husky + lint-staged** : Hooks Git pour vérification automatique

### Conventions de code
- **Composants** : PascalCase avec export nommé (`export const MonComposant`)
- **Fonctions utilitaires** : camelCase
- **Interfaces** : Préfixe `I` (ex: `ICooking`)
- **Props** : Suffixe `Props` pour les types (ex: `InformationRowProps`)

### Style et formatage
- **Indentation** : 2 espaces
- **Quotes** : Doubles quotes
- **Line ending** : LF
- **Semicolons** : Toujours
- **Trailing commas** : ES5
- **Arrow parentheses** : Toujours

### Classes CSS
- **Framework** : TailwindCSS
- **Tri automatique** : Les classes CSS sont triées automatiquement par BiomeJS
- **Responsive** : Mobile-first avec préfixes `sm:`, `md:`, etc.

## Scripts disponibles

```bash
pnpm dev          # Serveur de développement
pnpm build        # Build de production
pnpm test         # Tests unitaires
pnpm check        # Vérification BiomeJS (lint + format)
pnpm check:fix    # Correction automatique
pnpm sort-package # Tri du package.json
```

## Règles spécifiques pour les contributions

### Gestion des erreurs
- Toujours gérer les cas d'erreur dans les opérations localStorage
- Utiliser les notifications toast pour informer l'utilisateur
- Valider les entrées utilisateur avec react-hook-form

### Performance
- Éviter l'usage du spread operator dans les reducers (`[...array, item]`)
- Préférer `array.push()` ou des méthodes mutantes
- Utiliser des clés uniques pour les listes React (éviter les index)

### Accessibilité
- Utiliser les attributs ARIA appropriés
- Labels pour tous les inputs
- Navigation clavier supportée
- Contraste suffisant pour les couleurs

### Tests
- Tests unitaires pour la logique métier (store, lib)
- Tests d'intégration pour les composants complexes
- Mocks appropriés pour localStorage et dépendances externes

## Bonnes pratiques spécifiques

1. **LocalStorage** : Toujours type les données avec les interfaces définies
2. **Forms** : Utiliser react-hook-form avec validation en mode `"all"`
3. **State management** : État local avec useState, pas de store global complexe
4. **Styling** : Classes utilitaires TailwindCSS, éviter le CSS custom
5. **Imports** : Utiliser les alias `@/` pour les imports relatifs

## Commandes Git Hooks

- **Pre-commit** : `biome check --write` + `sort-package-json` via lint-staged
- Automatisation de la qualité du code à chaque commit

Cette documentation guide les développeurs et GitHub Copilot dans la compréhension et l'évolution cohérente du projet.

Les props des composants React doivent etre type avec types et suivre la convetion suivante NomDuComposantProps. Par exemple, pour le composant `InformationRow`, le type des props sera `InformationRowProps`. Cela permet de maintenir une cohérence dans la nomenclature et facilite la compréhension du code par les autres développeurs.


Pour la creation de test unitaires pour les composants React, si il y en a pas, utiliser des data-testid pour cibler les éléments dans le DOM. Par exemple, pour un input de durée, utiliser `data-testid="input-duration"` pour faciliter la sélection dans les tests.
