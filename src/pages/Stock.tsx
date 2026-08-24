import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router-dom'
import { db, LABELS_FORMAT, type Article, type Produit } from '../db/db'
import { PageHeader } from '../components/Layout'
import { Card, Badge, EmptyState, FabLink } from '../components/ui'
import { formatFCFA, formatLitres } from '../lib/format'
import { produitLabel, LABELS_TYPE_PRODUIT } from '../lib/labels'

export default function Stock() {
  const produits = useLiveQuery(() => db.produits.toArray(), [])
  const articles = useLiveQuery(() => db.articles.toArray(), [])

  const loading = !produits || !articles

  const groupes = (produits ?? [])
    .map((p) => ({
      produit: p,
      articles: (articles ?? []).filter((a) => a.produitId === p.id).sort((a, b) => a.format.localeCompare(b.format)),
    }))
    .sort((a, b) => a.produit.type.localeCompare(b.produit.type) || produitLabel(a.produit).localeCompare(produitLabel(b.produit)))

  const alertes = (articles ?? []).filter((a) => a.stockActuel <= a.seuilAlerte)

  return (
    <div>
      <PageHeader title="Stock" />
      <div className="flex flex-col gap-4 p-4">
        {alertes.length > 0 && (
          <Card className="!border-amber-300 !bg-amber-50">
            <p className="text-sm font-semibold text-amber-800">⚠ {alertes.length} article(s) sous le seuil d'alerte</p>
          </Card>
        )}

        {loading && <p className="text-sm text-slate-400">Chargement…</p>}

        {!loading && groupes.length === 0 && (
          <EmptyState title="Aucun produit" subtitle="Ajoutez votre premier type d'huile pour commencer." />
        )}

        {groupes.map(({ produit, articles: arts }) => (
          <Card key={produit.id} className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-slate-900">{produitLabel(produit)}</p>
                <Badge tone={produit.type === 'neuve' ? 'good' : 'default'}>{LABELS_TYPE_PRODUIT[produit.type]}</Badge>
              </div>
            </div>
            <div className="flex flex-col divide-y divide-slate-100">
              {arts.length === 0 && <p className="py-2 text-sm text-slate-400">Aucun format enregistré</p>}
              {arts.map((a) => (
                <ArticleRow key={a.id} article={a} />
              ))}
            </div>
          </Card>
        ))}
      </div>
      <FabLink to="/stock/produits/nouveau" label="+ Nouveau produit" />
    </div>
  )
}

function ArticleRow({ article }: { article: Article }) {
  const enAlerte = article.stockActuel <= article.seuilAlerte
  return (
    <Link to={`/stock/ajuster/${article.id}`} className="flex items-center justify-between py-2.5 active:bg-slate-50">
      <div>
        <p className="text-sm font-medium text-slate-800">{LABELS_FORMAT[article.format]}</p>
        <p className="text-xs text-slate-400">CUMP {formatFCFA(article.coutMoyenPondere)}/L</p>
      </div>
      <div className="text-right">
        <p className={`text-sm font-bold tabular-nums ${enAlerte ? 'text-red-600' : 'text-slate-900'}`}>{formatLitres(article.stockActuel)}</p>
        {enAlerte && <Badge tone="bad">Stock bas</Badge>}
      </div>
    </Link>
  )
}

export function useProduitsMap() {
  const produits = useLiveQuery(() => db.produits.toArray(), [])
  const map = new Map<number, Produit>()
  produits?.forEach((p) => map.set(p.id, p))
  return map
}
