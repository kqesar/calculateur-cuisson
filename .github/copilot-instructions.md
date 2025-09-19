
**/*.jsx, **/*.tsx, **/*.js, **/*.ts, **/*.css, **/*.scss
# Calculateur de Cuisson - Instructions de Développement

## Vue d'ensemble du projet

Le **Calculateur de Cuisson** est une application web React qui permet de calculer les temps de cuisson des aliments en fonction de leur poids et type. L'application inclut des fonctionnalités avancées comme un minuteur interactif, un historique des calculs, et un système de notifications.

### Technologies utilisées

- **React 19+** avec TypeScript pour la type safety
- **Vite** comme outil de build moderne
- **pnpm** comme gestionnaire de packages
- **date-fns** pour la gestion et le formatage des dates
- **TailwindCSS** pour le styling responsive
- **React Hook Form** pour la gestion des formulaires
- **i18next** pour l'internationalisation (français/anglais)
- **Vitest** pour les tests
- **Biome** pour le linting et formatage

### Fonctionnalités principales

1. **Calcul de temps de cuisson** : Calcul automatique basé sur le poids et le type d'aliment
2. **Minuteur interactif** : Timer avec notifications audio/visuelles, pause/reprise, reset
3. **Calcul rapide** : Calculateur de produit en croix (règle de trois) avec calcul automatique
4. **Historique des calculs** : Sauvegarde locale avec formatage intelligent des dates
5. **Interface responsive** : Optimisée pour smartphone, tablette et desktop
6. **Notifications** : Système complet avec permissions, sons, et alertes visuelles
7. **Internationalisation** : Support français/anglais

## Instructions de développement

### Architecture du projet

- Utiliser les composants fonctionnels avec hooks comme pattern principal
- Implémenter la composition de composants plutôt que l'héritage
- Organiser les composants par fonctionnalité ou domaine pour la scalabilité
- Séparer clairement les composants de présentation et les composants conteneurs
- Utiliser des hooks personnalisés pour la logique réutilisable
- Le projet doit être entièrement responsive pour les petits smartphones, tablettes et desktop

## Standards de développement

### TypeScript et types
- Utiliser TypeScript avec des interfaces pour props, state et définitions de composants
- Définir des types appropriés pour les event handlers et refs
- Implémenter des composants génériques quand approprié
- Utiliser le mode strict dans tsconfig.json pour la type safety
- Créer des types union pour les variantes et états de composants

### Composants spécifiques au projet

#### CookingTimer
Composant minuteur avancé avec :
- États : idle, running, paused, completed
- Notifications à 5 minutes de la fin et à la completion
- Gestion des sons d'alarme persistants
- Interface responsive avec boutons adaptatifs
- Confirmation avant fermeture si en cours

#### QuickCalculatorView
Calculateur de produit en croix (règle de trois) avec :
- Calcul automatique dès que 3 valeurs sur 4 sont saisies  
- Mise en valeur visuelle du champ calculé (fond vert)
- Affichage de la formule et du calcul détaillé
- Interface responsive avec grille 2x2 sur mobile/desktop
- Support des nombres décimaux avec précision automatique
- Visualisation schématique A→B / C→D

#### TimerNotificationService
Service singleton pour :
- Gestion des permissions de notification
- Notifications push avec titre clignotant
- Sons d'alarme (tick, alarm, persistent alarm)
- Fallback gracieux si notifications non supportées

#### CalculationHistory
- Affichage intelligent des dates avec date-fns
- Formatage adaptatif selon la langue (français/anglais)
- Stockage local persistant

### Gestion des dates
- **OBLIGATOIRE** : Utiliser `date-fns` pour tout formatage de date
- Utiliser le hook `useDateFormatter()` pour le formatage adaptatif
- Fonctions disponibles : `formatCalculationDate`, `formatDetailedDate`, `formatCompactDate`
- Support automatique français/anglais selon la langue de l'interface

### Design responsive et mobile-first

**PRINCIPE FONDAMENTAL** : Toutes les fonctionnalités doivent être conçues en mobile-first et adaptées progressivement pour les écrans plus grands.

#### Breakpoints standardisés
- **Mobile** : par défaut (< 400px) - iPhone SE, smartphones compacts
- **Large mobile** : `min-[400px]` (≥ 400px) - iPhone standard, Android
- **Tablette** : `sm:` (≥ 640px) - iPad, tablettes Android
- **Desktop** : `md:` et plus (≥ 768px) - ordinateurs portables/bureau

#### Touch targets obligatoires
- **Taille minimale** : 44x44px pour tous les éléments interactifs
- **Classe CSS** : `.touch-target` pour respecter les standards d'accessibilité
- **Espacement** : Minimum 8px entre éléments tactiles
- **Padding adaptatif** : Plus généreux sur mobile (12px vs 8px desktop)

#### Layout mobile-first
```css
/* ✅ Bon : Mobile d'abord, puis desktop */
.container {
  flex-direction: column;  /* Mobile par défaut */
  gap: 8px;
}

@media (min-width: 640px) {
  .container {
    flex-direction: row;    /* Tablette+ */
    gap: 12px;
  }
}

/* ❌ Éviter : Desktop d'abord */
.container {
  flex-direction: row;     /* Desktop par défaut */
}
```

#### Adaptation du contenu par taille
- **Textes** : Plus courts sur mobile, icônes prioritaires
- **Navigation** : Hamburger menu sur mobile, horizontal sur desktop
- **Formulaires** : Stack vertical sur mobile, grille sur desktop
- **Modals** : Plein écran sur mobile, centrées sur desktop

#### Classes TailwindCSS mobile-first recommandées
```html
<!-- Boutons adaptatifs -->
<button class="px-2 py-1 sm:px-4 sm:py-2 text-sm sm:text-base touch-target">

<!-- Grilles responsives -->
<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 sm:gap-4">

<!-- Texte adaptatif -->
<h1 class="text-lg sm:text-xl md:text-2xl">

<!-- Espacement progressif -->
<div class="p-3 sm:p-4 md:p-6 space-y-2 sm:space-y-4">
```

#### Composants spécifiques mobile

**StorageDebugger** - Exemple d'adaptation mobile-first :
- Bouton compact avec icône seule sur mobile
- Modal plein écran sur mobile, fenêtre sur desktop
- Informations condensées avec badges sur mobile
- Actions en colonne sur mobile, ligne sur desktop

### Hooks personnalisés du projet

#### useTimer
Hook complet pour minuteurs avec :
- Gestion des états (idle, running, paused, completed)
- Callbacks onTick et onComplete
- Méthodes : start, pause, resume, stop, reset
- Nettoyage automatique des intervalles

#### useTimerNotifications
Hook pour notifications timer :
- Intégration avec TimerNotificationService
- Gestion des permissions
- Méthodes pour différents types de notifications

#### useDateFormatter
Hook pour formatage intelligent des dates :
- Détection automatique de la langue
- Formatage adaptatif selon l'ancienneté
- Support complet français/anglais

### Stockage local
- Utiliser les fonctions `getFromLocalStorage` et `setDataToLocalStorage`
- Typage strict avec génériques TypeScript
- Gestion d'erreurs avec fallback gracieux

### Expérience utilisateur mobile

#### Principes UX mobiles
- **Pouce-friendly** : Zones d'action accessibles avec le pouce
- **One-handed** : Interface utilisable d'une seule main
- **Swipe gestures** : Intégrer des gestes tactiles naturels
- **Visual feedback** : Réactions immédiates aux interactions

#### Optimisations tactiles
- **Boutons** : Au moins 44x44px avec classe `.touch-target`
- **Formulaires** : Labels clairs, validation en temps réel
- **Navigation** : Breadcrumbs adaptés, back button visible
- **Chargement** : Loaders appropriés, skeleton screens

#### Considérations de performance mobile
- **Images** : Responsive avec srcset, WebP support
- **Fonts** : Optimisation des polices, fallbacks système
- **Bundle** : Code splitting agressif pour mobile
- **Offline** : Support mode hors ligne si applicable

### Notifications et feedbacks
- Utiliser `showToast` pour les feedbacks utilisateur immédiats
- Types disponibles : `success`, `error` (plus `info`, `warning` si étendus)
- Messages adaptatifs selon la taille d'écran (émojis pour améliorer l'UX)
- **ToastNotification** : Composant container avec react-toastify configuré
- **TimerNotificationService** : Notifications push système avec sons d'alarme

### Tests
- Utiliser Vitest et React Testing Library
- Tester le comportement, pas l'implémentation
- Mock approprié des services externes (notifications, localStorage)
- Tests d'accessibilité inclus

### Performance
- Utiliser React.memo pour la mémorisation de composants si nécessaire
- useMemo et useCallback avec parcimonie
- Lazy loading avec React.lazy et Suspense
- Optimisation des bundles avec code splitting

### Sécurité
- Validation et échappement des données utilisateur
- Sanitisation des inputs pour prévenir XSS
- Pas de données sensibles dans localStorage
- Validation côté client ET côté serveur si applicable

### Accessibilité
- Utiliser les éléments HTML sémantiques
- Attributs ARIA appropriés
- Navigation clavier complète
- Alt text pour images et textes descriptifs pour icônes
- Ratios de contraste respectés
- Tests avec lecteurs d'écran

### Internationalisation
- Utiliser react-i18next pour toutes les chaînes
- Clés de traduction descriptives
- Support français/anglais complet
- Formatage des dates selon la langue
- Pluralisation gérée par i18next

### Patterns spécifiques recommandés

#### Gestion d'état locale
```typescript
const [state, setState] = useState(initialState);
// Pour logique complexe
const [state, dispatch] = useReducer(reducer, initialState);
```

#### Composants contrôlés
```typescript
const [value, setValue] = useState('');
<Input value={value} onChange={(e) => setValue(e.target.value)} />
```

#### Gestion des erreurs
```typescript
const [error, setError] = useState<string | null>(null);
// Error boundaries pour erreurs de composants
```

### Structure des fichiers recommandée
```
src/
  components/     # Composants réutilisables
    ui/          # Composants UI de base
  pages/         # Pages/vues principales
  hooks/         # Hooks personnalisés
  lib/           # Utilitaires et services
  store/         # Gestion d'état global
  interfaces/    # Types TypeScript
  assets/        # Ressources statiques
```

## Processus de mise à jour

**CRITIQUE** : Mettre à jour ces instructions et la documentation complète **immédiatement** lors de l'ajout de nouvelles fonctionnalités ou modifications architecturales significatives. Cette mise à jour est **obligatoire** et doit être faite **avant** la finalisation de toute pull request.

### Règle absolue de documentation

**Toute modification significative DOIT inclure :**

1. **Mise à jour de ces instructions Copilot** si les patterns ou technologies changent
2. **Mise à jour du README principal** si les fonctionnalités ou setup changent  
3. **Mise à jour de la documentation technique** dans `/docs/` si applicable
4. **Ajout de nouveaux guides** si de nouveaux domaines sont couverts

**Aucune exception** : La documentation obsolète cause plus de problèmes que l'absence de documentation.

### Checklist obligatoire pour nouvelles fonctionnalités

1. **Planification** : Architecture des composants et flux de données
2. **Types** : Définir les interfaces TypeScript appropriées
3. **Implémentation** : Respecter les patterns du projet
4. **Tests** : Couverture appropriée avec cas limites
5. **Responsive** : Vérifier sur tous les breakpoints (mobile, tablette, desktop)
6. **Accessibilité** : Tests avec navigation clavier et lecteurs d'écran
7. **📖 DOCUMENTATION** : **Mettre à jour immédiatement les fichiers concernés**
8. **🔄 COPILOT INSTRUCTIONS** : **Mettre à jour ces instructions si patterns changent**

### Documentation à maintenir

- **[README.md](../README.md)** : Vue d'ensemble, installation, usage
- **[DEVELOPMENT.md](../docs/DEVELOPMENT.md)** : Architecture et patterns de développement  
- **[TESTING.md](../docs/TESTING.md)** : Stratégies et exemples de tests
- **[ACCESSIBILITY.md](../docs/ACCESSIBILITY.md)** : Standards et implémentation a11y
- **[date-management.md](../docs/date-management.md)** : Gestion des dates avec date-fns
- **Ces instructions Copilot** : Patterns, composants spécifiques, hooks personnalisés

### Standards de commit

- Messages descriptifs en français ou anglais
- Commits atomiques et logiques
- Préfixes standardisés : `feat:`, `fix:`, `docs:`, `style:`, `refactor:`, `test:`, `chore:`
- **Toujours inclure** : `docs: update documentation for [feature]` quand applicable

### Revue de code - Points critiques

- ✅ Respect des patterns établis
- ✅ Cohérence avec l'architecture existante  
- ✅ Responsivité testée sur tous breakpoints
- ✅ Accessibilité validée (navigation clavier + lecteur d'écran)
- ✅ **Documentation mise à jour et cohérente**
- ✅ **Instructions Copilot actualisées si nécessaire**

### Mise à jour de ces instructions

**Quand mettre à jour ces instructions :**

- Ajout de nouveaux composants majeurs (avec patterns spécifiques)
- Modification des hooks personnalisés existants
- Ajout de nouvelles dépendances importantes
- Changement dans l'architecture ou structure du projet
- Nouveaux patterns de responsive design
- Évolution des standards de tests ou d'accessibilité
- Modification des workflows de développement

**Comment mettre à jour :**

1. Identifier la section concernée dans ces instructions
2. Ajouter/modifier les informations avec exemples concrets
3. Maintenir la cohérence avec la documentation existante
4. Tester que les nouvelles instructions sont claires et applicables

---

**Rappel** : Une documentation obsolète est pire qu'une absence de documentation. Gardez-la à jour en permanence.
    Consider external state management Zustand for complex applications
    Implement proper state normalization and data structures
    Use React Query or SWR for server state management

Hooks and Effects

    Use useEffect with proper dependency arrays to avoid infinite loops
    Implement cleanup functions in effects to prevent memory leaks
    Use useMemo and useCallback for performance optimization when needed
    Create custom hooks for reusable stateful logic
    Follow the rules of hooks (only call at the top level)
    Use useRef for accessing DOM elements and storing mutable values

Styling

    Use CSS Modules, Styled Components, or modern CSS-in-JS solutions
    Implement responsive design with mobile-first approach
    Follow BEM methodology or similar naming conventions for CSS classes
    Use CSS custom properties (variables) for theming
    Implement consistent spacing, typography, and color systems
    Ensure accessibility with proper ARIA attributes and semantic HTML

Performance Optimization

    Use React.memo for component memoization when appropriate
    Implement code splitting with React.lazy and Suspense
    Optimize bundle size with tree shaking and dynamic imports
    Use useMemo and useCallback judiciously to prevent unnecessary re-renders
    Implement virtual scrolling for large lists
    Profile components with React DevTools to identify performance bottlenecks

Data Fetching

    Use modern data fetching libraries React Query
    Implement proper loading, error, and success states
    Handle race conditions and request cancellation
    Use optimistic updates for better user experience
    Implement proper caching strategies
    Handle offline scenarios and network errors gracefully

Error Handling

    Implement Error Boundaries for component-level error handling
    Use proper error states in data fetching
    Implement fallback UI for error scenarios
    Log errors appropriately for debugging
    Handle async errors in effects and event handlers
    Provide meaningful error messages to users

Forms and Validation

    Use controlled components for form inputs
    Implement proper form validation with React Hook Form
    Handle form submission and error states appropriately
    Implement accessibility features for forms (labels, ARIA attributes)
    Use debounced validation for better user experience
    Handle file uploads and complex form scenarios

Routing

    Use React Router for client-side routing
    Implement nested routes and route protection
    Handle route parameters and query strings properly
    Implement lazy loading for route-based code splitting
    Use proper navigation patterns and back button handling
    Implement breadcrumbs and navigation state management

Testing

    Write unit tests for components using React Testing Library
    Test component behavior, not implementation details
    Use Vitest for test runner and assertion library
    Implement integration tests for complex component interactions
    Mock external dependencies and API calls appropriately
    Test accessibility features and keyboard navigation

Security

    Sanitize user inputs to prevent XSS attacks
    Validate and escape data before rendering
    Use HTTPS for all external API calls
    Implement proper authentication and authorization patterns
    Avoid storing sensitive data in localStorage or sessionStorage
    Use Content Security Policy (CSP) headers

Accessibility

    Use semantic HTML elements appropriately
    Implement proper ARIA attributes and roles
    Ensure keyboard navigation works for all interactive elements
    Provide alt text for images and descriptive text for icons
    Implement proper color contrast ratios
    Test with screen readers and accessibility tools

Implementation Process

    Plan component architecture and data flow
    Set up project structure with proper folder organization
    Define TypeScript interfaces and types
    Implement core components with proper styling
    Add state management and data fetching logic
    Implement routing and navigation
    Add form handling and validation
    Implement error handling and loading states
    Add testing coverage for components and functionality
    Optimize performance and bundle size
    Ensure accessibility compliance
    Add documentation and code comments

Additional Guidelines

    Follow React's naming conventions (PascalCase for components, camelCase for functions)
    Use meaningful commit messages and maintain clean git history
    Implement proper code splitting and lazy loading strategies
    Document complex components and custom hooks with JSDoc
    Use ESLint and Prettier for consistent code formatting
    Keep dependencies up to date and audit for security vulnerabilities
    Implement proper environment configuration for different deployment stages
    Use React Developer Tools for debugging and performance analysis

Common Patterns

    Higher-Order Components (HOCs) for cross-cutting concerns
    Render props pattern for component composition
    Compound components for related functionality
    Provider pattern for context-based state sharing
    Container/Presentational component separation
    Custom hooks for reusable logic extraction
