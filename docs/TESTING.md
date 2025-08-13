# 🧪 Guide des Tests

## Philosophie de test

### Principes

- **Tester le comportement, pas l'implémentation** : Focus sur ce que fait le composant
- **Tests unitaires en priorité** : Composants et hooks isolés
- **Tests d'intégration ciblés** : Interactions importantes
- **Accessibilité incluse** : Tests avec screen readers simulés

### Outils utilisés

- **Vitest** : Runner de tests moderne et rapide
- **React Testing Library** : Tests centrés utilisateur
- **@testing-library/jest-dom** : Matchers pour le DOM

## Structure des tests

### Organisation des fichiers

```text
src/
├── components/
│   ├── CookingTimer.tsx
│   └── CookingTimer.spec.tsx     # Tests du composant
├── hooks/
│   ├── useTimer.ts
│   └── useTimer.spec.ts          # Tests du hook
└── lib/
    ├── storage.ts
    └── storage.spec.ts           # Tests des utilitaires
```

### Conventions de nommage

- Fichiers : `*.spec.tsx` ou `*.spec.ts`
- Tests : descriptions en anglais pour cohérence
- Test IDs : `data-testid="component-action-element"`

## Tests de composants

### Template de base

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MonComposant } from './MonComposant';

// Mocks nécessaires
vi.mock('@/hooks/useTimer', () => ({
  useTimer: vi.fn(() => ({ /* mock return */ })),
}));

const defaultProps = {
  prop1: 'valeur',
  prop2: 42,
};

describe('MonComposant', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render with required props', () => {
    render(<MonComposant {...defaultProps} />);
    
    expect(screen.getByTestId('mon-composant')).toBeInTheDocument();
  });
});
```

### Exemples concrets

#### Test d'interaction utilisateur

```typescript
it('should start timer when start button clicked', () => {
  const mockStart = vi.fn();
  mockUseTimer.mockReturnValue({
    start: mockStart,
    status: 'idle',
    timeRemaining: 1800,
  });

  render(<CookingTimer {...defaultProps} />);

  const startButton = screen.getByTestId('timer-start-button');
  fireEvent.click(startButton);

  expect(mockStart).toHaveBeenCalledOnce();
});
```

#### Test d'affichage conditionnel

```typescript
it('should show pause button when running', () => {
  mockUseTimer.mockReturnValue({
    status: 'running',
    timeRemaining: 1500,
  });

  render(<CookingTimer {...defaultProps} />);

  expect(screen.getByTestId('timer-pause-button')).toBeInTheDocument();
  expect(screen.queryByTestId('timer-start-button')).not.toBeInTheDocument();
});
```

#### Test de props

```typescript
it('should display cooking information correctly', () => {
  render(
    <CookingTimer 
      cookingType="Poulet"
      weight={1.5}
      durationMinutes={30}
    />
  );

  expect(screen.getByText(/Minuterie - Poulet/)).toBeInTheDocument();
  expect(screen.getByText(/1.5kg/)).toBeInTheDocument();
  expect(screen.getByText(/30 minutes/)).toBeInTheDocument();
});
```

## Tests de hooks

### Hook simple

```typescript
import { renderHook, act } from '@testing-library/react';
import { useTimer } from './useTimer';

describe('useTimer', () => {
  it('should initialize with correct values', () => {
    const { result } = renderHook(() => useTimer(60));

    expect(result.current.timeRemaining).toBe(60);
    expect(result.current.status).toBe('idle');
  });

  it('should start counting down', () => {
    vi.useFakeTimers();
    
    const { result } = renderHook(() => useTimer(60));

    act(() => {
      result.current.start();
    });

    expect(result.current.status).toBe('running');

    // Avancer le temps
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(result.current.timeRemaining).toBe(59);

    vi.useRealTimers();
  });
});
```

### Hook avec callbacks

```typescript
it('should call onComplete when timer ends', () => {
  const onComplete = vi.fn();
  const { result } = renderHook(() => 
    useTimer(1, { onComplete })
  );

  act(() => {
    result.current.start();
  });

  act(() => {
    vi.advanceTimersByTime(1000);
  });

  expect(onComplete).toHaveBeenCalledOnce();
  expect(result.current.status).toBe('completed');
});
```

## Mocking

### Services externes

#### LocalStorage

```typescript
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
});
```

#### Notifications

```typescript
vi.mock('@/lib/timerNotifications', () => ({
  useTimerNotifications: () => ({
    notifyCookingComplete: vi.fn(),
    playAlarmSound: vi.fn(),
    requestPermission: vi.fn().mockResolvedValue('granted'),
  }),
}));
```

#### Date et temps

```typescript
// Figer le temps pour les tests
vi.useFakeTimers();
vi.setSystemTime(new Date('2024-01-15T10:00:00'));

// Dans le test
act(() => {
  vi.advanceTimersByTime(5000); // Avancer de 5 secondes
});

// Nettoyer
vi.useRealTimers();
```

### APIs du navigateur

#### Confirmation dialogs

```typescript
beforeEach(() => {
  window.confirm = vi.fn();
});

it('should show confirmation when closing running timer', () => {
  window.confirm.mockReturnValue(false);
  
  render(<CookingTimer {...props} />);
  
  const closeButton = screen.getByTestId('close-timer-button');
  fireEvent.click(closeButton);

  expect(window.confirm).toHaveBeenCalledWith(
    'La minuterie est en cours. Voulez-vous vraiment fermer ?'
  );
});
```

## Tests d'accessibilité

### ARIA et rôles

```typescript
it('should have proper ARIA attributes', () => {
  render(<CookingTimer {...props} />);

  const timer = screen.getByRole('timer');
  expect(timer).toHaveAttribute('aria-live', 'polite');
  expect(timer).toHaveAttribute('aria-label');
});
```

### Navigation clavier

```typescript
it('should handle keyboard navigation', () => {
  render(<Button onClick={mockOnClick}>Test</Button>);

  const button = screen.getByRole('button');
  
  fireEvent.keyDown(button, { key: 'Enter' });
  expect(mockOnClick).toHaveBeenCalled();

  fireEvent.keyDown(button, { key: ' ' });
  expect(mockOnClick).toHaveBeenCalledTimes(2);
});
```

### Labels et descriptions

```typescript
it('should have proper labels for form inputs', () => {
  render(<CookingForm />);

  const weightInput = screen.getByLabelText(/poids/i);
  expect(weightInput).toBeInTheDocument();
  expect(weightInput).toHaveAttribute('aria-describedby');
});
```

## Tests d'intégration

### Workflow complet

```typescript
describe('Cooking calculation workflow', () => {
  it('should calculate, save and start timer', async () => {
    render(<CalculatorView />);

    // Sélectionner type de cuisson
    const typeSelect = screen.getByLabelText(/type/i);
    fireEvent.change(typeSelect, { target: { value: 'Poulet' } });

    // Entrer le poids
    const weightInput = screen.getByLabelText(/poids/i);
    fireEvent.change(weightInput, { target: { value: '1.5' } });

    // Sauvegarder
    const saveButton = screen.getByTestId('save-calculation-button');
    fireEvent.click(saveButton);

    // Vérifier toast de succès
    expect(await screen.findByText(/sauvegardé/i)).toBeInTheDocument();

    // Créer minuterie
    const timerButton = screen.getByTestId('start-timer-button');
    fireEvent.click(timerButton);

    // Vérifier minuterie affichée
    expect(screen.getByTestId('cooking-timer')).toBeInTheDocument();
  });
});
```

## Configuration des tests

### vitest.config.js

```javascript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    globals: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      threshold: {
        global: {
          branches: 80,
          functions: 80,
          lines: 80,
          statements: 80,
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

### test-setup.ts

```typescript
import '@testing-library/jest-dom';
import { beforeEach, vi } from 'vitest';

// Mock des APIs du navigateur
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock Notification API
Object.defineProperty(window, 'Notification', {
  value: class MockNotification {
    static permission = 'granted';
    static requestPermission = vi.fn().mockResolvedValue('granted');
    constructor() {}
  },
});

// Nettoyer les mocks entre tests
beforeEach(() => {
  vi.clearAllMocks();
});
```

## Couverture de code

### Objectifs

- **Lignes** : 80% minimum
- **Branches** : 80% minimum  
- **Fonctions** : 80% minimum
- **Statements** : 80% minimum

### Génération du rapport

```bash
# Tests avec couverture
pnpm test:coverage

# Ouvrir le rapport HTML
open coverage/index.html
```

### Exclusions

```javascript
// Dans le code, exclure des lignes
/* istanbul ignore next */
if (process.env.NODE_ENV === 'development') {
  console.log('Debug info');
}
```

## Debugging des tests

### Outils utiles

```typescript
// Voir le DOM rendu
screen.debug();

// Lister les éléments accessibles
screen.logTestingPlaygroundURL();

// Trouver par texte partiel
screen.getByText(/pattern/i);

// Attendre un élément asynchrone
await screen.findByText('Loaded');

// Vérifier l'absence
expect(screen.queryByText('Hidden')).not.toBeInTheDocument();
```

### Erreurs communes

#### Élément non trouvé

```typescript
// ❌ Mauvais
screen.getByText('Exact text');

// ✅ Bon
screen.getByText(/pattern/i);
screen.getByTestId('reliable-id');
```

#### Tests asynchrones

```typescript
// ❌ Mauvais
expect(screen.getByText('Async content')).toBeInTheDocument();

// ✅ Bon
expect(await screen.findByText('Async content')).toBeInTheDocument();
```

## Bonnes pratiques

### Sélecteurs prioritaires

1. **getByRole** : Sémantique et accessible
2. **getByLabelText** : Formulaires
3. **getByTestId** : Dernier recours fiable

### Organisation des tests

```typescript
describe('Component', () => {
  describe('rendering', () => {
    // Tests d'affichage
  });

  describe('interactions', () => {
    // Tests d'événements
  });

  describe('edge cases', () => {
    // Cas limites
  });
});
```

### Assertions claires

```typescript
// ❌ Vague
expect(result).toBeTruthy();

// ✅ Spécifique
expect(result.status).toBe('completed');
expect(screen.getByText('Success')).toBeInTheDocument();
```

---

Pour plus d'informations sur les tests, consulter la [documentation React Testing Library](https://testing-library.com/docs/react-testing-library/intro/).
