# 📋 Guide de Développement

## Architecture de l'application

### Vue d'ensemble

Le **Calculateur de Cuisson** suit une architecture modulaire basée sur React avec TypeScript, privilégiant les composants fonctionnels et les hooks personnalisés.

### Principes de design

- **Mobile-first** : Interface optimisée pour smartphones avant desktop
- **Composition over inheritance** : Utilisation de la composition de composants
- **Single responsibility** : Chaque composant a une responsabilité unique
- **Type safety** : TypeScript strict pour la robustesse
- **Accessibility first** : Accessibilité intégrée dès la conception

## Structure des composants

### Hiérarchie des composants

```text
App
├── CalculatorView
│   ├── CookingCalculation
│   │   ├── AutocompleteSelect
│   │   ├── Input
│   │   └── CookingTimer
│   │       ├── Button
│   │       └── Timer Display
│   └── CalculationHistory
│       ├── DateDisplay
│       └── InformationRow
└── LanguageSelector
```

### Types de composants

#### Composants de présentation
- **Button**, **Input**, **DateDisplay** : Composants UI purs
- Props typées avec interfaces TypeScript
- Pas de logique métier, seulement affichage

#### Composants conteneurs
- **CookingCalculation**, **CalculationHistory** : Gestion d'état local
- Intégration avec hooks personnalisés
- Orchestration des composants enfants

#### Composants métier
- **CookingTimer** : Logique complexe de minuteur
- **AutocompleteSelect** : Composant spécialisé avec recherche

## Gestion d'état

### État local (useState/useReducer)

```typescript
// État simple
const [cookingType, setCookingType] = useState('');

// État complexe avec useReducer
const [timerState, dispatch] = useReducer(timerReducer, initialState);
```

### État global (hooks personnalisés)

```typescript
// Partage d'état entre composants
const { calculations, addCalculation } = useCalculationHistory();
const { cookingList, addCookingType } = useCookingList();
```

### Persistance (localStorage)

```typescript
// Utilitaires typés pour le stockage
const calculations = getFromLocalStorage<Calculation[]>('calculations', []);
setDataToLocalStorage('calculations', newCalculations);
```

## Hooks personnalisés

### useTimer

Hook principal pour la gestion du minuteur :

```typescript
const { 
  timeRemaining, 
  status, 
  start, 
  pause, 
  resume, 
  stop, 
  reset 
} = useTimer(duration, callbacks);
```

**États du timer** :
- `idle` : Prêt à démarrer
- `running` : En cours d'exécution
- `paused` : En pause
- `completed` : Terminé

### useTimerNotifications

Hook pour les notifications et sons :

```typescript
const {
  notifyCookingComplete,
  notifyCookingWarning,
  playAlarmSound,
  requestPermission
} = useTimerNotifications();
```

### useDateFormatter

Hook pour le formatage intelligent des dates :

```typescript
const { 
  formatCalculationDate,
  formatDetailedDate,
  formatCompactDate 
} = useDateFormatter();
```

## Responsivité

### Breakpoints TailwindCSS

- **Mobile** : par défaut (< 400px)
- **Large mobile** : `min-[400px]` (≥ 400px)
- **Tablet** : `sm:` (≥ 640px)
- **Desktop** : `md:` et plus (≥ 768px)

### Patterns responsive

```tsx
// Adaptation du contenu selon la taille
<span className="hidden min-[400px]:inline">Texte complet</span>
<span className="min-[400px]:hidden">Court</span>

// Layout adaptatif
<div className="flex flex-col min-[400px]:flex-row gap-2 min-[400px]:gap-4">
```

## Tests

### Structure des tests

```text
src/
├── components/
│   ├── CookingTimer.tsx
│   └── CookingTimer.spec.tsx
├── hooks/
│   ├── useTimer.ts
│   └── useTimer.spec.ts
└── lib/
    ├── storage.ts
    └── storage.spec.ts
```

### Patterns de test

#### Tests de composants

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { CookingTimer } from './CookingTimer';

describe('CookingTimer', () => {
  it('should start timer when start button clicked', () => {
    render(<CookingTimer {...props} />);
    
    const startButton = screen.getByTestId('timer-start-button');
    fireEvent.click(startButton);
    
    expect(mockTimer.start).toHaveBeenCalled();
  });
});
```

#### Tests de hooks

```typescript
import { renderHook, act } from '@testing-library/react';
import { useTimer } from './useTimer';

describe('useTimer', () => {
  it('should start counting down when started', () => {
    const { result } = renderHook(() => useTimer(60));
    
    act(() => {
      result.current.start();
    });
    
    expect(result.current.status).toBe('running');
  });
});
```

### Mocking

#### Services externes

```typescript
// Mock du service de notifications
vi.mock('@/lib/timerNotifications', () => ({
  useTimerNotifications: () => ({
    notifyCookingComplete: vi.fn(),
    playAlarmSound: vi.fn(),
  }),
}));

// Mock du localStorage
vi.mock('@/lib/storage', () => ({
  getFromLocalStorage: vi.fn(),
  setDataToLocalStorage: vi.fn(),
}));
```

## Performance

### Optimisations

#### Mémorisation de composants

```typescript
import { memo } from 'react';

export const ExpensiveComponent = memo(({ data }) => {
  return <div>{/* Rendu complexe */}</div>;
});
```

#### Hooks de performance

```typescript
// useMemo pour calculs coûteux
const expensiveValue = useMemo(() => 
  heavyCalculation(data), [data]
);

// useCallback pour fonctions stables
const handleClick = useCallback(() => {
  onClick(id);
}, [onClick, id]);
```

### Code splitting

```typescript
// Lazy loading des pages
const SettingsPage = lazy(() => import('./pages/SettingsPage'));

// Usage avec Suspense
<Suspense fallback={<Loading />}>
  <SettingsPage />
</Suspense>
```

## Sécurité

### Validation des données

```typescript
// Validation côté client
const validateCookingData = (data: CookingData): boolean => {
  return data.weight > 0 && data.type.trim().length > 0;
};

// Sanitisation des inputs
const sanitizeInput = (input: string): string => {
  return input.trim().replace(/[<>]/g, '');
};
```

### Prévention XSS

```typescript
// Éviter dangerouslySetInnerHTML
// Utiliser les props React normales

// Échapper les données utilisateur
const userInput = escapeHtml(rawInput);
```

## Accessibilité

### Bonnes pratiques

#### HTML sémantique

```tsx
// Utiliser les bons éléments
<button type="button" onClick={handleClick}>
  Action
</button>

<input 
  aria-label="Poids de l'aliment"
  aria-describedby="weight-help"
  type="number"
/>
```

#### Navigation clavier

```typescript
const handleKeyDown = (event: KeyboardEvent) => {
  if (event.key === 'Enter' || event.key === ' ') {
    handleAction();
  }
};
```

#### ARIA labels

```tsx
<div 
  role="timer"
  aria-live="polite"
  aria-label={`Temps restant: ${formatTime(timeRemaining)}`}
>
  {formatTime(timeRemaining)}
</div>
```

## Debugging

### Outils de développement

#### React DevTools
- Inspection des props et state
- Profiler pour performance
- Hooks debugging

#### Console logging

```typescript
// Logging conditionnel
if (process.env.NODE_ENV === 'development') {
  console.log('Timer state:', timerState);
}
```

### Tests de debug

```typescript
// Debug dans les tests
import { screen } from '@testing-library/react';

// Voir le DOM rendu
screen.debug();

// Lister les éléments trouvés
screen.logTestingPlaygroundURL();
```

## Déploiement

### Build de production

```bash
# Build optimisé
pnpm build

# Analyse du bundle
pnpm build --analyze
```

### Variables d'environnement

```typescript
// Types pour l'environnement
interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_ENABLE_NOTIFICATIONS: boolean;
}
```

### Optimisations

- **Tree shaking** automatique avec Vite
- **Code splitting** par routes
- **Minification** des assets
- **Compression gzip** sur le serveur

## Maintenance

### Checklist de mise à jour

1. **Dépendances** : `pnpm update`
2. **Tests** : `pnpm test`
3. **Linting** : `pnpm lint:fix`
4. **Build** : `pnpm build`
5. **Documentation** : Mettre à jour si nécessaire

### Monitoring

- **Bundle size** : Surveiller avec `pnpm build --analyze`
- **Performance** : Lighthouse CI
- **Tests** : Coverage minimale 80%
- **Accessibilité** : Tests automatisés

---

Pour toute question ou contribution, consulter le [README principal](../README.md).
