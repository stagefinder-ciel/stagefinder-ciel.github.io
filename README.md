# StageFinder

Trouver et suivre ses stages (Bac Pro CIEL) : recherche dans l'annuaire officiel des entreprises, tableaux, colonnes par état, relances, modèles de mails, carte.

- Site : https://stagefinder-ciel.github.io
- Hébergement : GitHub Pages · Comptes et données : Firebase (offre gratuite Spark)

## Rôles
- **Admin** (timeovil05@gmail.com) : comptes, suivi de tous les élèves, historique.
- **Professeur** : voit et commente les suivis des élèves.
- **Élève** : son propre suivi.

L'admin est fixé dans `firestore.rules` et `js/firebase-config.js` (les deux doivent correspondre).
