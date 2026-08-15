import Dexie, { type EntityTable } from 'dexie'

export type TypeProduit = 'neuve' | 'usagee'
export type FormatArticle = '1L' | '5L' | '20L' | '25L' | 'fut208L' | 'vrac'
export type TypeFournisseur = 'garage_collecte' | 'distributeur'
export type TypeClient = 'garage' | 'station_service' | 'particulier' | 'recycleur'
export type ModePaiement = 'especes' | 'mobile_money' | 'virement' | 'credit'
export type CategorieTresorerie =
  | 'vente'
  | 'achat'
  | 'transport'
  | 'frais_divers'
  | 'apport'
  | 'retrait'
  | 'reglement_client'
  | 'reglement_fournisseur'

export const LABELS_FORMAT: Record<FormatArticle, string> = {
  '1L': '1 L',
  '5L': '5 L',
  '20L': '20 L',
  '25L': '25 L',
  fut208L: 'Fût 208 L',
  vrac: 'Vrac (L)',
}

export const LITRES_PAR_FORMAT: Record<FormatArticle, number> = {
  '1L': 1,
  '5L': 5,
  '20L': 20,
  '25L': 25,
  fut208L: 208,
  vrac: 1,
}

export interface Produit {
  id: number
  type: TypeProduit
  marque: string
  qualite: string
  notes: string
  createdAt: string
}

export interface Article {
  id: number
  produitId: number
  format: FormatArticle
  stockActuel: number // en litres
  coutMoyenPondere: number // FCFA / litre
  seuilAlerte: number // en litres
}

export interface Fournisseur {
  id: number
  nom: string
  telephone: string
  quartier: string
  type: TypeFournisseur
  notes: string
  createdAt: string
}

export interface Client {
  id: number
  nom: string
  telephone: string
  quartier: string
  type: TypeClient
  notes: string
  createdAt: string
}

export interface Achat {
  id: number
  date: string // ISO
  fournisseurId: number
  articleId: number
  quantiteLitres: number
  prixUnitaire: number // FCFA / litre
  montantTotal: number
  modePaiement: ModePaiement
  notes: string
}

export interface Vente {
  id: number
  date: string
  clientId: number
  articleId: number
  quantiteLitres: number
  prixUnitaireVente: number
  montantTotal: number
  coutUnitaireAuMoment: number
  marge: number
  modePaiement: ModePaiement
  notes: string
}

export type TypeMouvementStock = 'entree_achat' | 'sortie_vente' | 'ajustement' | 'perte'

export interface MouvementStock {
  id: number
  date: string
  articleId: number
  type: TypeMouvementStock
  quantite: number // signé (+ entrée, - sortie)
  reference: string // ex: "achat:12" ou "vente:7"
  stockApres: number
  notes: string
}

export type TypeMouvementTresorerie = 'entree' | 'sortie'

export interface MouvementTresorerie {
  id: number
  date: string
  type: TypeMouvementTresorerie
  montant: number
  categorie: CategorieTresorerie
  reference: string
  description: string
}

export const db = new Dexie('huile-gestion') as Dexie & {
  produits: EntityTable<Produit, 'id'>
  articles: EntityTable<Article, 'id'>
  fournisseurs: EntityTable<Fournisseur, 'id'>
  clients: EntityTable<Client, 'id'>
  achats: EntityTable<Achat, 'id'>
  ventes: EntityTable<Vente, 'id'>
  mouvementsStock: EntityTable<MouvementStock, 'id'>
  mouvementsTresorerie: EntityTable<MouvementTresorerie, 'id'>
}

db.version(1).stores({
  produits: '++id, type, marque',
  articles: '++id, produitId, format',
  fournisseurs: '++id, nom, type',
  clients: '++id, nom, type',
  achats: '++id, date, fournisseurId, articleId',
  ventes: '++id, date, clientId, articleId',
  mouvementsStock: '++id, date, articleId, type',
  mouvementsTresorerie: '++id, date, type, categorie',
})
