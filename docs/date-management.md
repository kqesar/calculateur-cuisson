# Gestion des dates avec date-fns

Ce projet utilise maintenant `date-fns` pour une gestion moderne et internationalisée des dates.

## Fonctionnalités

### Formatage automatique selon la langue

Le projet détecte automatiquement la langue de l'utilisateur et formate les dates en conséquence :

- **Français** : "Aujourd'hui à 14:30", "Hier à 10:15", "il y a 3 jours"
- **Anglais** : "Today at 14:30", "Yesterday at 10:15", "3 days ago"

### Fonctions disponibles

#### `formatCalculationDate(date, language?)`
Format adapté pour l'historique des calculs :
- Affiche "Aujourd'hui/Today" pour les dates d'aujourd'hui
- Affiche "Hier/Yesterday" pour les dates d'hier
- Affiche la distance relative pour les dates récentes
- Affiche la date complète pour les dates anciennes

#### `formatDetailedDate(date, language?)`
Format détaillé pour les tooltips et informations complètes :
- "lundi 15 janvier 2024 à 14:30"
- "Monday January 15, 2024 at 14:30"

#### `formatCompactDate(date, language?)`
Format compact pour les tableaux :
- "14:30" (aujourd'hui)
- "Hier 14:30" / "Yesterday 14:30"
- "15/01 14:30"

### Hook personnalisé

```typescript
import { useDateFormatter } from '@/lib/useDateFormatter';

const MyComponent = () => {
  const { formatCalculationDate, formatDetailedDate } = useDateFormatter();

  return (
    <div>
      <span title={formatDetailedDate(myDate)}>
        {formatCalculationDate(myDate)}
      </span>
    </div>
  );
};
```

### Stockage

Les dates sont stockées au format ISO string pour une meilleure compatibilité :

```typescript
import { dateToStorageString, dateFromStorageString } from '@/lib/dateUtils';

// Stockage
const dateStr = dateToStorageString(new Date());

// Récupération
const date = dateFromStorageString(dateStr);
```

## Migration

L'ancien code utilisant `new Date().toLocaleString()` a été remplacé par les nouvelles fonctions date-fns pour :
- ✅ Meilleure gestion des fuseaux horaires
- ✅ Formatage cohérent et personnalisable
- ✅ Support de l'internationalisation
- ✅ Performance améliorée
- ✅ Code plus maintenable
