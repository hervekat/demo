import { db, type ModePaiement } from '../db/db'

export async function enregistrerAchat(input: {
  date: string
  fournisseurId: number
  articleId: number
  quantiteLitres: number
  prixUnitaire: number
  modePaiement: ModePaiement
  notes: string
}) {
  const montantTotal = input.quantiteLitres * input.prixUnitaire

  return db.transaction('rw', db.articles, db.achats, db.mouvementsStock, db.mouvementsTresorerie, async () => {
    const article = await db.articles.get(input.articleId)
    if (!article) throw new Error('Article introuvable')

    const ancienStock = article.stockActuel
    const nouveauStock = ancienStock + input.quantiteLitres
    const nouveauCump =
      nouveauStock > 0
        ? (ancienStock * article.coutMoyenPondere + input.quantiteLitres * input.prixUnitaire) / nouveauStock
        : article.coutMoyenPondere

    const achatId = await db.achats.add({
      id: undefined as unknown as number,
      date: input.date,
      fournisseurId: input.fournisseurId,
      articleId: input.articleId,
      quantiteLitres: input.quantiteLitres,
      prixUnitaire: input.prixUnitaire,
      montantTotal,
      modePaiement: input.modePaiement,
      notes: input.notes,
    })

    await db.articles.update(input.articleId, {
      stockActuel: nouveauStock,
      coutMoyenPondere: nouveauCump,
    })

    await db.mouvementsStock.add({
      id: undefined as unknown as number,
      date: input.date,
      articleId: input.articleId,
      type: 'entree_achat',
      quantite: input.quantiteLitres,
      reference: `achat:${achatId}`,
      stockApres: nouveauStock,
      notes: '',
    })

    if (input.modePaiement !== 'credit') {
      await db.mouvementsTresorerie.add({
        id: undefined as unknown as number,
        date: input.date,
        type: 'sortie',
        montant: montantTotal,
        categorie: 'achat',
        reference: `achat:${achatId}`,
        description: '',
      })
    }

    return achatId
  })
}

export async function enregistrerVente(input: {
  date: string
  clientId: number
  articleId: number
  quantiteLitres: number
  prixUnitaireVente: number
  modePaiement: ModePaiement
  notes: string
}) {
  const montantTotal = input.quantiteLitres * input.prixUnitaireVente

  return db.transaction('rw', db.articles, db.ventes, db.mouvementsStock, db.mouvementsTresorerie, async () => {
    const article = await db.articles.get(input.articleId)
    if (!article) throw new Error('Article introuvable')

    const coutUnitaireAuMoment = article.coutMoyenPondere
    const marge = (input.prixUnitaireVente - coutUnitaireAuMoment) * input.quantiteLitres
    const nouveauStock = article.stockActuel - input.quantiteLitres

    const venteId = await db.ventes.add({
      id: undefined as unknown as number,
      date: input.date,
      clientId: input.clientId,
      articleId: input.articleId,
      quantiteLitres: input.quantiteLitres,
      prixUnitaireVente: input.prixUnitaireVente,
      montantTotal,
      coutUnitaireAuMoment,
      marge,
      modePaiement: input.modePaiement,
      notes: input.notes,
    })

    await db.articles.update(input.articleId, { stockActuel: nouveauStock })

    await db.mouvementsStock.add({
      id: undefined as unknown as number,
      date: input.date,
      articleId: input.articleId,
      type: 'sortie_vente',
      quantite: -input.quantiteLitres,
      reference: `vente:${venteId}`,
      stockApres: nouveauStock,
      notes: '',
    })

    if (input.modePaiement !== 'credit') {
      await db.mouvementsTresorerie.add({
        id: undefined as unknown as number,
        date: input.date,
        type: 'entree',
        montant: montantTotal,
        categorie: 'vente',
        reference: `vente:${venteId}`,
        description: '',
      })
    }

    return venteId
  })
}

export async function ajusterStock(input: {
  date: string
  articleId: number
  nouveauStock: number
  notes: string
}) {
  return db.transaction('rw', db.articles, db.mouvementsStock, async () => {
    const article = await db.articles.get(input.articleId)
    if (!article) throw new Error('Article introuvable')

    const delta = input.nouveauStock - article.stockActuel
    if (delta === 0) return

    await db.articles.update(input.articleId, { stockActuel: input.nouveauStock })

    await db.mouvementsStock.add({
      id: undefined as unknown as number,
      date: input.date,
      articleId: input.articleId,
      type: delta > 0 ? 'ajustement' : 'perte',
      quantite: delta,
      reference: 'ajustement_manuel',
      stockApres: input.nouveauStock,
      notes: input.notes,
    })
  })
}

export async function enregistrerMouvementCaisse(input: {
  date: string
  type: 'entree' | 'sortie'
  montant: number
  categorie: 'transport' | 'frais_divers' | 'apport' | 'retrait' | 'reglement_client' | 'reglement_fournisseur'
  description: string
}) {
  return db.mouvementsTresorerie.add({
    id: undefined as unknown as number,
    date: input.date,
    type: input.type,
    montant: input.montant,
    categorie: input.categorie,
    reference: '',
    description: input.description,
  })
}
