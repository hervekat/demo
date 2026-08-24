import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { PageHeader } from '../components/Layout'
import { Card, EmptyState, FabLink, Badge } from '../components/ui'
import { formatDate, formatFCFA, formatLitres } from '../lib/format'
import { articleLabel, LABELS_MODE_PAIEMENT } from '../lib/labels'

export default function Achats() {
  const achats = useLiveQuery(() => db.achats.orderBy('date').reverse().toArray(), [])
  const articles = useLiveQuery(() => db.articles.toArray(), [])
  const produits = useLiveQuery(() => db.produits.toArray(), [])
  const fournisseurs = useLiveQuery(() => db.fournisseurs.toArray(), [])

  const articleById = new Map((articles ?? []).map((a) => [a.id, a]))
  const produitById = new Map((produits ?? []).map((p) => [p.id, p]))
  const fournisseurById = new Map((fournisseurs ?? []).map((f) => [f.id, f]))

  const loading = !achats

  return (
    <div>
      <PageHeader title="Achats" />
      <div className="flex flex-col gap-3 p-4">
        {loading && <p className="text-sm text-slate-400">Chargement…</p>}
        {!loading && achats!.length === 0 && (
          <EmptyState title="Aucun achat enregistré" subtitle="Enregistrez votre première entrée de stock." />
        )}
        {(achats ?? []).map((a) => {
          const article = articleById.get(a.articleId)
          const produit = article ? produitById.get(article.produitId) : undefined
          const fournisseur = fournisseurById.get(a.fournisseurId)
          return (
            <Card key={a.id} className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <p className="font-medium text-slate-900">{articleLabel(article, produit)}</p>
                <p className="font-bold tabular-nums text-slate-900">{formatFCFA(a.montantTotal)}</p>
              </div>
              <div className="flex items-center justify-between text-sm text-slate-500">
                <span>{fournisseur?.nom ?? 'Fournisseur supprimé'}</span>
                <span>{formatLitres(a.quantiteLitres)} · {formatFCFA(a.prixUnitaire)}/L</span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{formatDate(a.date)}</span>
                <Badge tone={a.modePaiement === 'credit' ? 'warn' : 'default'}>{LABELS_MODE_PAIEMENT[a.modePaiement]}</Badge>
              </div>
            </Card>
          )
        })}
      </div>
      <FabLink to="/achats/nouveau" label="+ Nouvel achat" />
    </div>
  )
}
