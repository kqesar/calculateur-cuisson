# 🍳 Calculateur de Cuisson

Une application web moderne pour calculer les temps de cuisson des aliments avec minuteur intégré, historique des calculs et **calculateur de produit en croix**.

## ✨ Fonctionnalités

- 📊 **Calcul automatique** des temps de cuisson basé sur le poids et type d'aliment
- ⏲️ **Minuteur interactif** avec notifications audio/visuelles
- 🧮 **Calcul rapide** - Calculateur de produit en croix (règle de trois)
- 📱 **Interface responsive** optimisée smartphone, tablette et desktop
- 📝 **Historique des calculs** avec sauvegarde locale
- 🔔 **Notifications push** avec permissions et sons d'alarme
- 🌍 **Multilingue** français/anglais avec formatage de dates adaptatif
- ♿ **Accessibilité** complète avec navigation clavier

## 🚀 Démarrage rapide

### Prérequis

- Node.js 18+
- pnpm

### Installation

```bash
# Cloner le projet
git clone <repository-url>
cd calculateur-cuisson

# Installer les dépendances
pnpm install

# Démarrer en développement
pnpm dev

# Construire pour production
pnpm build

# Lancer les tests
pnpm test
```

### Scripts disponibles

```bash
pnpm dev          # Serveur de développement
pnpm build        # Build de production
pnpm preview      # Prévisualiser le build
pnpm test         # Tests unitaires
pnpm test:coverage # Tests avec couverture
pnpm lint         # Vérification du code
pnpm lint:fix     # Correction automatique
pnpm format       # Formatage du code
```

## 🏗️ Architecture

### Technologies principales

- **React 19+** avec TypeScript pour la robustesse
- **Vite** pour un build moderne et rapide  
- **TailwindCSS** pour le styling responsive
- **date-fns** pour la gestion intelligente des dates
- **react-i18next** pour l'internationalisation
- **Vitest** pour les tests
- **Biome** pour le linting et formatage

### Structure du projet

```text
src/
├── components/          # Composants réutilisables
│   ├── ui/             # Composants UI de base
│   ├── CookingTimer.tsx # Minuteur avancé
│   └── ...
├── pages/              # Pages principales
├── hooks/              # Hooks personnalisés
├── lib/                # Utilitaires et services
├── store/              # Gestion d'état
├── interfaces/         # Types TypeScript
└── assets/            # Ressources statiques
```

## 🎯 Composants clés

### CookingTimer

Minuteur avancé avec états complets (idle, running, paused, completed), notifications à 5 minutes et à la fin, gestion des alarmes persistantes et interface responsive.

### QuickCalculatorView

Calculateur de produit en croix (règle de trois) avec calcul automatique de la valeur manquante dès que 3 valeurs sur 4 sont saisies. Interface intuitive avec mise en valeur de la valeur calculée et affichage des formules utilisées.

### TimerNotificationService

Service singleton pour notifications push, sons d'alarme et gestion des permissions avec fallback gracieux.

### CalculationHistory

Affichage intelligent de l'historique avec formatage adaptatif des dates selon la langue.

## 📚 Documentation

- [📋 Guide de développement](./docs/DEVELOPMENT.md)
- [📅 Gestion des dates](./docs/date-management.md)
- [🧪 Guide des tests](./docs/TESTING.md)
- [♿ Accessibilité](./docs/ACCESSIBILITY.md)

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/ma-fonctionnalite`)
3. Commit les changes (`git commit -m 'feat: ajouter ma fonctionnalité'`)
4. Push vers la branche (`git push origin feature/ma-fonctionnalite`)
5. Ouvrir une Pull Request

### Standards de contribution

- Respecter les patterns établis dans [les instructions Copilot](./.github/copilot-instructions.md)
- Ajouter des tests pour toute nouvelle fonctionnalité
- Vérifier la responsivité sur tous les breakpoints
- **Mettre à jour la documentation** lors de changements significatifs

## 📄 Licence

Ce projet est sous licence [MIT](./LICENCE).

## 🔧 Dépannage

### Problèmes courants

#### Les notifications ne fonctionnent pas

- Vérifier les permissions du navigateur
- Tester en HTTPS (requis pour notifications)

#### Le timer ne démarre pas

- Vérifier la console pour d'éventuelles erreurs
- S'assurer que le poids et type sont correctement renseignés

#### Problèmes de build

- Nettoyer le cache : `rm -rf node_modules/.vite`
- Réinstaller : `pnpm install --frozen-lockfile`

Pour plus d'aide, consulter la [documentation complète](./docs/) ou ouvrir une issue.

---

**Note** : Cette application est optimisée pour les navigateurs modernes supportant les notifications push et les APIs Audio.
