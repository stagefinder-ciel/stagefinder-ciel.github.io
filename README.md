# StageFinder

Suivi des recherches de stage (Bac Pro CIEL) : tableaux d'entreprises, statuts, relances, carte, commentaires, historique et partage avec les professeurs.

- Site : https://stagefinder-ciel.github.io
- Hébergement : GitHub Pages (fichiers statiques)
- Comptes et données : Firebase (Authentication + Cloud Firestore, offre gratuite Spark)

## Configuration
1. Remplir `js/firebase-config.js` avec la configuration web du projet Firebase.
2. Copier `firestore.rules` dans Firebase > Firestore > Règles, puis publier.
3. Ajouter le domaine `stagefinder-ciel.github.io` dans Firebase > Authentication > Paramètres > Domaines autorisés.
4. Créer les comptes dans Firebase > Authentication > Utilisateurs.
