# Activer les statistiques du portfolio (≈ 15 minutes, une seule fois)

1. **Créer le projet Supabase** : supabase.com → *Start your project* → connexion avec GitHub → *New project*
   (nom : `portfolio-stats`, choisissez un mot de passe de base de données, région : Europe).
2. **Créer la table** : menu *SQL Editor* → *New query* → collez tout le contenu de `setup-stats.sql` → *Run*.
3. **Créer votre compte admin** : *Authentication* → *Users* → *Add user* → *Create new user*
   (e-mail : yasmineboumaiza92@gmail.com, un mot de passe, cochez *Auto Confirm User*).
4. **Bloquer les inscriptions** : *Authentication* → *Sign In / Providers* → décochez *Allow new users to sign up* → *Save*.
5. **Copier les clés** : *Project Settings* → *API* (ou *Data API*) → copiez **Project URL** et la clé **anon public**.
6. **Les coller** dans `stats-config.js` (`SUPABASE_URL` et `SUPABASE_ANON_KEY`).

Tableau de bord : `https://yasmineboumaiza92-cpu.github.io/yassmine.github.io/admin.html`
