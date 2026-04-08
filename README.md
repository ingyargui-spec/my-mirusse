# FinTrack Pro - Gestionnaire de Dépenses Moderne

Une application web élégante et performante pour suivre vos finances personnelles, gérer vos comptes et atteindre vos objectifs d'épargne.

## 🚀 Fonctionnalités

- **Tableau de bord complet** : Visualisez vos dépenses mensuelles, la répartition par catégorie et votre progression d'épargne.
- **Gestion Multi-comptes** : Suivez vos soldes en Banque et en Cash.
- **Transferts** : Déplacez facilement de l'argent entre vos comptes avec un historique complet.
- **Plafonds de dépenses** : Définissez des limites mensuelles par catégorie (Transport, Maison, etc.) et recevez des alertes en cas de dépassement.
- **Suivi d'épargne** : Gérez vos objectifs à court et long terme avec des barres de progression visuelles.
- **Analyse IA** : Obtenez un résumé intelligent de votre mois et des recommandations personnalisées grâce à Google Gemini.
- **Design Moderne** : Interface responsive, minimaliste et fluide.

## 🛠️ Installation Locale

1. Clonez le dépôt.
2. Installez les dépendances :
   ```bash
   npm install
   ```
3. Configurez votre clé API Gemini dans un fichier `.env` :
   ```env
   GEMINI_API_KEY=votre_cle_api
   ```
4. Lancez le serveur de développement :
   ```bash
   npm run dev
   ```

## 🌐 Déploiement sur Vercel

Pour déployer cette application sur Vercel :

1. **Préparation** : Assurez-vous que votre code est sur un dépôt GitHub, GitLab ou Bitbucket.
2. **Connexion** : Connectez-vous à [Vercel](https://vercel.com) et cliquez sur "New Project".
3. **Import** : Importez votre dépôt.
4. **Configuration** :
   - **Framework Preset** : Vite (ou Other si non détecté).
   - **Build Command** : `npm run build`.
   - **Output Directory** : `dist`.
   - **Environment Variables** : Ajoutez `GEMINI_API_KEY` avec votre clé.
5. **Déployer** : Cliquez sur "Deploy".

*Note : Comme l'application utilise SQLite (`better-sqlite3`), les données seront réinitialisées à chaque nouveau déploiement sur Vercel (car le système de fichiers est éphémère). Pour une persistance réelle en production, il est recommandé d'utiliser PostgreSQL (Vercel Postgres).*

## 🧩 Stack Technique

- **Frontend** : React 19, Tailwind CSS 4, Recharts, Lucide React, Motion.
- **Backend** : Node.js, Express.
- **Base de données** : SQLite (better-sqlite3).
- **IA** : Google Gemini API.
