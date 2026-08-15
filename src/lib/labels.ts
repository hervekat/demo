import type { Article, Produit, TypeFournisseur, TypeClient, ModePaiement, CategorieTresorerie } from '../db/db'
import { LABELS_FORMAT } from '../db/db'

export function produitLabel(p: Pick<Produit, 'type' | 'marque' | 'qualite'> | undefined): string {
  if (!p) return '—'
  const parts = [p.marque, p.qualite].filter(Boolean)
  return parts.length ? parts.join(' ') : p.type === 'neuve' ? 'Huile neuve' : 'Huile usagée'
}

export function articleLabel(article: Pick<Article, 'format'> | undefined, produit: Produit | undefined): string {
  if (!article) return '—'
  return `${produitLabel(produit)} · ${LABELS_FORMAT[article.format]}`
}

export const LABELS_TYPE_PRODUIT: Record<'neuve' | 'usagee', string> = {
  neuve: 'Neuve',
  usagee: 'Usagée',
}

export const LABELS_TYPE_FOURNISSEUR: Record<TypeFournisseur, string> = {
  garage_collecte: 'Garage / collecte usagée',
  distributeur: 'Distributeur (neuf)',
}

export const LABELS_TYPE_CLIENT: Record<TypeClient, string> = {
  garage: 'Garage',
  station_service: 'Station-service',
  particulier: 'Particulier',
  recycleur: 'Recycleur',
}

export const LABELS_MODE_PAIEMENT: Record<ModePaiement, string> = {
  especes: 'Espèces',
  mobile_money: 'Mobile Money',
  virement: 'Virement',
  credit: 'À crédit',
}

export const LABELS_CATEGORIE_TRESORERIE: Record<CategorieTresorerie, string> = {
  vente: 'Vente',
  achat: 'Achat',
  transport: 'Transport',
  frais_divers: 'Frais divers',
  apport: 'Apport',
  retrait: 'Retrait',
  reglement_client: 'Règlement client (crédit)',
  reglement_fournisseur: 'Règlement fournisseur (crédit)',
}
