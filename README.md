# Gestion Huile Moteur

Application web de gestion pour un business d'achat-revente d'huile moteur (neuve et usagée) à Lomé, Togo.

Auteur : Massamesso Katassoli

## Fonctionnalités

- **Stock** : catalogue de produits (neuve/usagée, marque, qualité) par format de conditionnement (1L, 5L, 20L, 25L, fût 208L, vrac), avec alerte de seuil bas et coût moyen pondéré (CUMP).
- **Achats** : entrées de stock liées à un fournisseur, mise à jour automatique du stock et du CUMP.
- **Ventes** : sorties de stock liées à un client, calcul automatique de la marge (prix de vente − CUMP).
- **Contacts** : fiches fournisseurs (garages de collecte, distributeurs) et clients (garages, stations-service, recycleurs, particuliers) avec historique et volumes.
- **Tableau de bord** : chiffre d'affaires, marge, top clients/fournisseurs, alerte de vente à perte, graphique d'évolution ventes/achats, par période (jour/semaine/mois/tout).
- **Trésorerie** : entrées/sorties de caisse (ventes, achats, transport, frais divers, apports, retraits, règlements de crédit) et solde en temps réel.

## Stack technique

- React + TypeScript + Vite
- Tailwind CSS pour l'interface (mobile-first)
- Dexie (IndexedDB) : toutes les données restent **en local sur l'appareil**, l'application fonctionne **hors-ligne** (PWA installable via `vite-plugin-pwa`)
- Recharts pour les graphiques

## Démarrage

```bash
npm install
npm run dev
```

## Build de production

```bash
npm run build
npm run preview
```

## Notes

- Toutes les données sont stockées localement dans le navigateur (IndexedDB). Il n'y a pas de synchronisation serveur : penser à ne pas vider les données du navigateur/l'application, et à exporter/sauvegarder régulièrement si besoin (fonctionnalité à ajouter si nécessaire).
- Devise : FCFA. Interface en français.
