import { db } from './db'

export async function seedIfEmpty() {
  const count = await db.produits.count()
  if (count > 0) return

  const now = new Date().toISOString()

  const produitNeuf = await db.produits.add({
    id: undefined as unknown as number,
    type: 'neuve',
    marque: 'Total',
    qualite: '20W50',
    notes: '',
    createdAt: now,
  })
  const produitUsagee = await db.produits.add({
    id: undefined as unknown as number,
    type: 'usagee',
    marque: 'Huile usagée',
    qualite: 'Générique',
    notes: '',
    createdAt: now,
  })

  await db.articles.bulkAdd([
    { id: undefined as unknown as number, produitId: produitNeuf, format: '1L', stockActuel: 0, coutMoyenPondere: 0, seuilAlerte: 24 },
    { id: undefined as unknown as number, produitId: produitNeuf, format: '5L', stockActuel: 0, coutMoyenPondere: 0, seuilAlerte: 50 },
    { id: undefined as unknown as number, produitId: produitNeuf, format: '20L', stockActuel: 0, coutMoyenPondere: 0, seuilAlerte: 100 },
    { id: undefined as unknown as number, produitId: produitNeuf, format: '25L', stockActuel: 0, coutMoyenPondere: 0, seuilAlerte: 100 },
    { id: undefined as unknown as number, produitId: produitNeuf, format: 'fut208L', stockActuel: 0, coutMoyenPondere: 0, seuilAlerte: 208 },
    { id: undefined as unknown as number, produitId: produitUsagee, format: 'vrac', stockActuel: 0, coutMoyenPondere: 0, seuilAlerte: 200 },
  ])
}
