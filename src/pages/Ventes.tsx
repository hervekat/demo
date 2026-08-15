import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { PageHeader } from '../components/Layout'
import { Card, EmptyState, FabLink, Badge } from '../components/ui'
import { formatDate, formatFCFA, formatLitres } from '../lib/format'
import { articleLabel, LABELS_MODE_PAIEMENT } from '../lib/labels'

export default function Ventes() {
  const ventes = useLiveQuery(() => db.ventes.orderBy('date').reverse().toArray(), [])
  const articles = useLiveQuery(() => db.articles.toArray(), [])
  const produits = useLiveQuery(() => db.produits.toArray(), [])
  const clients = useLiveQuery(() => db.clients.toArray(), [])

  const articleById = new Map((articles ?? []).map((a) => [a.id, a]))
  const produitById = new Map((produits ?? []).map((p) => [p.id, p]))
  const clientById = new Map((clients ?? []).map((c) => [c.id, c]))

  const loading = !ventes

  return (
    <div>
      <PageHeader title="Ventes" />
      <div className="flex flex-col gap-3 p-4">
        {loading && <p className="text-sm text-slate-400">Chargement…</p>}
        {!loading && ventes!.length === 0 && (
          <EmptyState title="Aucune vente enregistrée" subtitle="Enregistrez votre première vente." />
        )}
        {(ventes ?? []).map((v) => {
          const article = articleById.get(v.articleId)
          const produit = article ? produitById.get(article.produitId) : undefined
          const client = clientById.get(v.clientId)
          const perte = v.marge < 0
          return (
            <Card key={v.id} className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <p className="font-medium text-slate-900">{articleLabel(article, produit)}</p>
                <p className="font-bold tabular-nums text-slate-900">{formatFCFA(v.montantTotal)}</p>
              </div>
              <div className="flex items-center justify-between text-sm text-slate-500">
                <span>{client?.nom ?? 'Client supprimé'}</span>
                <span>{formatLitres(v.quantiteLitres)} · {formatFCFA(v.prixUnitaireVente)}/L</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">{formatDate(v.date)}</span>
                <div className="flex items-center gap-1.5">
                  <Badge tone={perte ? 'bad' : 'good'}>Marge {formatFCFA(v.marge)}</Badge>
                  <Badge tone={v.modePaiement === 'credit' ? 'warn' : 'default'}>{LABELS_MODE_PAIEMENT[v.modePaiement]}</Badge>
                </div>
              </div>
            </Card>
          )
        })}
      </div>
      <FabLink to="/ventes/nouvelle" label="+ Nouvelle vente" />
    </div>
  )
}
