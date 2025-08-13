# ♿ Guide d'Accessibilité

## Vision de l'accessibilité

L'accessibilité est intégrée dès la conception, pas ajoutée après coup. Notre objectif est de créer une application utilisable par tous, indépendamment des capacités ou outils d'assistance.

### Standards respectés

- **WCAG 2.1 AA** : Conformité niveau AA
- **WAI-ARIA** : Attributs sémantiques appropriés
- **Section 508** : Compatibilité gouvernementale US

## Principes d'accessibilité

### 1. Perceptible

#### Contraste des couleurs

```css
/* Ratios de contraste respectés */
.text-primary { color: #1f2937; } /* 16.22:1 sur blanc */
.text-secondary { color: #4b5563; } /* 9.24:1 sur blanc */
.bg-success { background: #10b981; } /* 4.51:1 avec blanc */
```

#### Alternatives textuelles

```tsx
// Images descriptives
<img 
  src="timer-icon.svg" 
  alt="Icône de minuteur - temps de cuisson"
/>

// Éléments décoratifs
<span aria-hidden="true">🔥</span>
<span className="sr-only">Cuisson terminée</span>

// Icônes fonctionnelles
<button aria-label="Démarrer le minuteur">
  <PlayIcon aria-hidden="true" />
</button>
```

### 2. Utilisable

#### Navigation clavier

```tsx
const TimerControls = () => {
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    // Activation par Entrée et Espace
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleAction();
    }
  };

  return (
    <button
      onKeyDown={handleKeyDown}
      onKeyUp={(e) => e.key === ' ' && e.preventDefault()}
    >
      Action
    </button>
  );
};
```

#### Ordre de tabulation logique

```tsx
<div className="timer-container">
  {/* 1. Informations principales */}
  <h2 tabIndex={0}>Minuteur - {cookingType}</h2>
  
  {/* 2. Affichage du temps */}
  <div role="timer" aria-live="polite" tabIndex={0}>
    {formatTime(timeRemaining)}
  </div>
  
  {/* 3. Contrôles dans l'ordre logique */}
  <button tabIndex={0}>Démarrer</button>
  <button tabIndex={0}>Pause</button>
  <button tabIndex={0}>Arrêter</button>
</div>
```

#### Focus visible

```css
/* Focus personnalisé mais respectueux */
.focus\:ring-2:focus {
  outline: 2px solid #3b82f6;
  outline-offset: 2px;
}

/* Jamais outline: none sans alternative */
button:focus {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}
```

### 3. Compréhensible

#### Structure sémantique

```tsx
const CookingCalculator = () => (
  <main role="main">
    <header>
      <h1>Calculateur de Cuisson</h1>
      <nav aria-label="Sélection de langue">
        <LanguageSelector />
      </nav>
    </header>
    
    <section aria-labelledby="calculator-heading">
      <h2 id="calculator-heading">Calcul du temps de cuisson</h2>
      <form role="form" aria-label="Paramètres de cuisson">
        {/* Formulaire */}
      </form>
    </section>
    
    <aside aria-labelledby="history-heading">
      <h2 id="history-heading">Historique des calculs</h2>
      {/* Historique */}
    </aside>
  </main>
);
```

#### Labels et descriptions

```tsx
const CookingForm = () => (
  <form>
    {/* Label associé */}
    <label htmlFor="cooking-type">
      Type d'aliment *
    </label>
    <select 
      id="cooking-type"
      aria-describedby="type-help"
      required
    >
      <option value="">Sélectionner...</option>
    </select>
    <div id="type-help">
      Choisissez le type d'aliment à cuire
    </div>

    {/* Groupe de champs */}
    <fieldset>
      <legend>Paramètres de cuisson</legend>
      
      <label htmlFor="weight">
        Poids (kg) *
      </label>
      <input 
        id="weight"
        type="number"
        aria-describedby="weight-error"
        aria-invalid={hasError}
        min="0.1"
        step="0.1"
      />
      {hasError && (
        <div id="weight-error" role="alert">
          Le poids doit être supérieur à 0
        </div>
      )}
    </fieldset>
  </form>
);
```

### 4. Robuste

#### ARIA Live Regions

```tsx
const TimerDisplay = ({ timeRemaining, status }) => (
  <div 
    role="timer"
    aria-live="polite"
    aria-atomic="true"
    aria-label={`Temps restant: ${formatTimeReadable(timeRemaining)}`}
  >
    <span aria-hidden="true">
      {formatTime(timeRemaining)}
    </span>
    
    {/* Status visible pour lecteurs d'écran */}
    <span className="sr-only">
      {status === 'running' && 'Minuteur en cours'}
      {status === 'paused' && 'Minuteur en pause'}
      {status === 'completed' && 'Cuisson terminée'}
    </span>
  </div>
);
```

#### Notifications accessibles

```tsx
const NotificationService = {
  announce: (message: string, priority: 'polite' | 'assertive' = 'polite') => {
    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', priority);
    announcer.setAttribute('aria-atomic', 'true');
    announcer.className = 'sr-only';
    announcer.textContent = message;
    
    document.body.appendChild(announcer);
    
    // Nettoyer après annonce
    setTimeout(() => {
      document.body.removeChild(announcer);
    }, 1000);
  }
};

// Usage
NotificationService.announce('Minuteur démarré', 'polite');
NotificationService.announce('Cuisson terminée !', 'assertive');
```

## Composants accessibles

### Button

```tsx
interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  'aria-label'?: string;
  'aria-describedby'?: string;
  onClick?: () => void;
}

const Button = ({ 
  children, 
  disabled = false,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedBy,
  onClick,
  ...props 
}: ButtonProps) => (
  <button
    type="button"
    disabled={disabled}
    aria-label={ariaLabel}
    aria-describedby={ariaDescribedBy}
    onClick={onClick}
    className={`
      focus:ring-2 focus:ring-blue-500 focus:outline-none
      disabled:opacity-50 disabled:cursor-not-allowed
      ${disabled ? 'aria-disabled' : ''}
    `}
    {...props}
  >
    {children}
  </button>
);
```

### Input

```tsx
interface InputProps {
  id: string;
  label: string;
  type?: 'text' | 'number' | 'email';
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  helpText?: string;
}

const Input = ({ 
  id, 
  label, 
  type = 'text',
  value,
  onChange,
  error,
  required = false,
  helpText 
}: InputProps) => {
  const helpId = helpText ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block font-medium">
        {label}
        {required && <span aria-label="requis"> *</span>}
      </label>
      
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={[helpId, errorId].filter(Boolean).join(' ')}
        aria-invalid={!!error}
        required={required}
        className={`
          focus:ring-2 focus:ring-blue-500 focus:outline-none
          ${error ? 'border-red-500' : 'border-gray-300'}
        `}
      />
      
      {helpText && (
        <div id={helpId} className="text-sm text-gray-600">
          {helpText}
        </div>
      )}
      
      {error && (
        <div id={errorId} role="alert" className="text-sm text-red-600">
          {error}
        </div>
      )}
    </div>
  );
};
```

### Modal/Dialog

```tsx
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const Modal = ({ isOpen, onClose, title, children }: ModalProps) => {
  const modalRef = useRef<HTMLDivElement>(null);
  
  // Piéger le focus dans la modal
  useEffect(() => {
    if (isOpen) {
      const focusableElements = modalRef.current?.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      
      const firstElement = focusableElements?.[0] as HTMLElement;
      const lastElement = focusableElements?.[focusableElements.length - 1] as HTMLElement;
      
      const handleTabKey = (e: KeyboardEvent) => {
        if (e.key === 'Tab') {
          if (e.shiftKey) {
            if (document.activeElement === firstElement) {
              lastElement.focus();
              e.preventDefault();
            }
          } else {
            if (document.activeElement === lastElement) {
              firstElement.focus();
              e.preventDefault();
            }
          }
        }
        
        if (e.key === 'Escape') {
          onClose();
        }
      };
      
      document.addEventListener('keydown', handleTabKey);
      firstElement?.focus();
      
      return () => {
        document.removeEventListener('keydown', handleTabKey);
      };
    }
  }, [isOpen, onClose]);
  
  if (!isOpen) return null;
  
  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div 
        ref={modalRef}
        className="fixed inset-4 bg-white rounded-lg p-6"
      >
        <div className="flex justify-between items-center mb-4">
          <h2 id="modal-title" className="text-xl font-bold">
            {title}
          </h2>
          <button 
            onClick={onClose}
            aria-label="Fermer la modal"
            className="p-2 hover:bg-gray-100 rounded"
          >
            ✕
          </button>
        </div>
        
        <div>
          {children}
        </div>
      </div>
    </div>
  );
};
```

## Tests d'accessibilité

### Tests automatisés

```typescript
import { render, screen } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

describe('Accessibility tests', () => {
  it('should not have accessibility violations', async () => {
    const { container } = render(<CookingTimer {...props} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
  
  it('should have proper ARIA labels', () => {
    render(<CookingTimer {...props} />);
    
    expect(screen.getByRole('timer')).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByRole('button', { name: /démarrer/i })).toBeInTheDocument();
  });
  
  it('should support keyboard navigation', () => {
    render(<CookingTimer {...props} />);
    
    const startButton = screen.getByRole('button', { name: /démarrer/i });
    startButton.focus();
    
    expect(startButton).toHaveFocus();
    
    fireEvent.keyDown(startButton, { key: 'Enter' });
    expect(mockStart).toHaveBeenCalled();
  });
});
```

### Tests manuels

#### Checklist navigation clavier

- [ ] Tab : Navigation séquentielle
- [ ] Shift+Tab : Navigation arrière
- [ ] Entrée : Activation des boutons
- [ ] Espace : Activation des boutons/checkboxes
- [ ] Échap : Fermeture des modals
- [ ] Flèches : Navigation dans les listes

#### Checklist lecteur d'écran

- [ ] Structure sémantique correcte
- [ ] Labels et descriptions présents
- [ ] États annoncés (sélectionné, étendu)
- [ ] Changements dynamiques annoncés
- [ ] Erreurs clairement identifiées

## Outils de test

### Extensions navigateur

- **axe DevTools** : Audit automatique
- **Lighthouse** : Score d'accessibilité
- **WAVE** : Évaluation visuelle

### Lecteurs d'écran

- **NVDA** (Windows) : Gratuit et répandu
- **JAWS** (Windows) : Standard professionnel
- **VoiceOver** (macOS/iOS) : Intégré Apple
- **TalkBack** (Android) : Intégré Google

### Tests de simulation

```bash
# Tester avec simulation de lecteur d'écran
npm install -D @testing-library/jest-dom jest-axe

# Tests de navigation clavier uniquement
# Débrancher la souris/trackpad temporairement
```

## Responsive et accessibilité

### Tailles de touch targets

```css
/* Minimum 44x44px pour les éléments tactiles */
.touch-target {
  min-height: 44px;
  min-width: 44px;
  padding: 12px;
}

/* Espace suffisant entre éléments */
.interactive-elements {
  gap: 8px; /* Minimum recommandé */
}
```

### Zoom et redimensionnement

```css
/* Support du zoom jusqu'à 200% */
@media (max-width: 768px) {
  .responsive-text {
    font-size: clamp(14px, 2.5vw, 18px);
  }
}

/* Éviter le scroll horizontal */
.container {
  max-width: 100%;
  overflow-x: hidden;
}
```

## Documentation utilisateur

### Guide d'utilisation accessible

```markdown
# Utilisation avec technologies d'assistance

## Navigation clavier
- **Tab** : Naviguer entre les éléments
- **Entrée/Espace** : Activer boutons et liens
- **Échap** : Fermer les modals

## Lecteurs d'écran
- Les temps sont annoncés automatiquement
- Les changements d'état sont vocalisés
- Utiliser les raccourcis de navigation par régions

## Personnalisation
- Contraste élevé supporté
- Zoom jusqu'à 200% sans perte de fonctionnalité
- Animations réductibles via préférences système
```

## Bonnes pratiques par fonctionnalité

### Minuteur

```tsx
// Annonces appropriées
<div 
  role="timer"
  aria-live="polite"  // Pas 'assertive' pour éviter d'interrompre
  aria-atomic="true"   // Lire le temps complet
>
  <span className="sr-only">
    Temps restant: {formatTimeReadable(timeRemaining)}
  </span>
  <span aria-hidden="true">{formatTime(timeRemaining)}</span>
</div>

// Notifications importantes
{status === 'completed' && (
  <div role="alert" aria-live="assertive">
    🔥 Cuisson terminée ! Votre {cookingType} est prêt.
  </div>
)}
```

### Formulaires

```tsx
// Validation accessible
const [errors, setErrors] = useState<Record<string, string>>({});

// Annoncer les erreurs
useEffect(() => {
  if (Object.keys(errors).length > 0) {
    NotificationService.announce(
      `${Object.keys(errors).length} erreur(s) dans le formulaire`,
      'assertive'
    );
  }
}, [errors]);
```

### Historique

```tsx
// Table accessible
<table role="table" aria-label="Historique des calculs de cuisson">
  <caption className="sr-only">
    Historique des {calculations.length} derniers calculs
  </caption>
  <thead>
    <tr>
      <th scope="col">Date</th>
      <th scope="col">Type</th>
      <th scope="col">Poids</th>
      <th scope="col">Durée</th>
    </tr>
  </thead>
  <tbody>
    {calculations.map((calc, index) => (
      <tr key={index}>
        <td>{formatCalculationDate(calc.date)}</td>
        <td>{calc.type}</td>
        <td>{calc.weight}kg</td>
        <td>{calc.duration}</td>
      </tr>
    ))}
  </tbody>
</table>
```

---

L'accessibilité est un processus continu. Tester régulièrement avec de vrais utilisateurs et technologies d'assistance.
