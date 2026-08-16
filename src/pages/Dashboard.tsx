import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router-dom'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts'
import { db } from '../db/db'
import { PageHeader } from '../components/Layout'
import { Card, StatTile, Badge, EmptyState } from '../components/ui'
import { formatFCFA, formatLitres } from '../lib/format'
import { produitLabel } from '../lib/labels'
import { getPlage, dansPlage, joursDeLaPlage, type Periode } from '../lib/reports'

const PERIODES: { value: Periode; label: string }[] = [
  { value: 'jour', label: "Aujourd'hui" },
  { value: 'semaine', label: 'Semaine' },
  { value: 'mois', label: 'Mois' },
  { value: 'tout', label: 'Tout' },
]

export default function Dashboard() {
  const [periode, setPeriode] = useState<Periode>('semaine')

  const ventes = useLiveQuery(() => db.ventes.toArray(), [])
  const achats = useLiveQuery(() => db.achats.toArray(), [])
  const articles = useLiveQuery(() => db.articles.toArray(), [])
  const produits = useLiveQuery(() => db.produits.toArray(), [])
  const clients = useLiveQuery(() => db.clients.toArray(), [])
  const fournisseurs = useLiveQuery(() => db.fournisseurs.toArray(), [])
  const mouvementsTresorerie = useLiveQuery(() => db.mouvementsTresorerie.toArray(), [])

  const loading = !ventes || !achats || !articles || !produits || !clients || !fournisseurs || !mouvementsTresorerie

  const plage = useMemo(() => getPlage(periode), [periode])

  const ventesPeriode = useMemo(() => (ventes ?? []).filter((v) => dansPlage(v.date, plage)), [ventes, plage])
  const achatsPeriode = useMemo(() => (achats ?? []).filter((a) => dansPlage(a.date, plage)), [achats, plage])

  const ca = ventesPeriode.reduce((s, v) => s + v.montantTotal, 0)
  const marge = ventesPeriode.reduce((s, v) => s + v.marge, 0)
  const totalAchats = achatsPeriode.reduce((s, a) => s + a.montantTotal, 0)

  const solde = (mouvementsTresorerie ?? []).reduce((s, m) => s + (m.type === 'entree' ? m.montant : -m.montant), 0)

  const articleById = new Map((articles ?? []).map((a) => [a.id, a]))
  const produitById = new Map((produits ?? []).map((p) => [p.id, p]))
  const clientById = new Map((clients ?? []).map((c) => [c.id, c]))
  const fournisseurById = new Map((fournisseurs ?? []).map((f) => [f.id, f]))

  const alertesStock = (articles ?? []).filter((a) => a.stockActuel <= a.seuilAlerte)

  // Rentabilité par produit
  const margeParProduit = new Map<number, { label: string; marge: number; ca: number }>()
  for (const v of ventesPeriode) {
    const article = articleById.get(v.articleId)
    if (!article) continue
    const produit = produitById.get(article.produitId)
    const key = article.produitId
    const entry = margeParProduit.get(key) ?? { label: produitLabel(produit), marge: 0, ca: 0 }
    entry.marge += v.marge
    entry.ca += v.montantTotal
    margeParProduit.set(key, entry)
  }
  const produitsAPerte = [...margeParProduit.values()].filter((p) => p.marge < 0)

  // Top clients / fournisseurs par volume
  const volumeParClient = new Map<number, number>()
  for (const v of ventesPeriode) volumeParClient.set(v.clientId, (volumeParClient.get(v.clientId) ?? 0) + v.quantiteLitres)
  const topClients = [...volumeParClient.entries()]
    .map(([id, vol]) => ({ nom: clientById.get(id)?.nom ?? 'Client supprimé', vol }))
    .sort((a, b) => b.vol - a.vol)
    .slice(0, 5)

  const volumeParFournisseur = new Map<number, number>()
  for (const a of achatsPeriode) volumeParFournisseur.set(a.fournisseurId, (volumeParFournisseur.get(a.fournisseurId) ?? 0) + a.quantiteLitres)
  const topFournisseurs = [...volumeParFournisseur.entries()]
    .map(([id, vol]) => ({ nom: fournisseurById.get(id)?.nom ?? 'Fournisseur supprimé', vol }))
    .sort((a, b) => b.vol - a.vol)
    .slice(0, 5)

  // Graphe évolution par jour
  const jours = periode === 'tout' ? [] : joursDeLaPlage(plage)
  const chartData = jours.map((jour) => {
    const key = jour.toDateString()
    const ventesJour = ventesPeriode.filter((v) => new Date(v.date).toDateString() === key).reduce((s, v) => s + v.montantTotal, 0)
    const achatsJour = achatsPeriode.filter((a) => new Date(a.date).toDateString() === key).reduce((s, a) => s + a.montantTotal, 0)
    return {
      jour: jour.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
      Ventes: ventesJour,
      Achats: achatsJour,
    }
  })

  return (
    <div>
      <PageHeader title="Tableau de bord" />
      <div className="flex flex-col gap-4 p-4">
        <div className="flex gap-2 overflow-x-auto">
          {PERIODES.map((p) => (
            <button
              key={p.value}
              onClick={() => setPeriode(p.value)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium ${
                periode === p.value ? 'bg-orange-600 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-sm text-slate-400">Chargement…</p>
        ) : (
          <>
            {alertesStock.length > 0 && (
              <Link to="/stock">
                <Card className="!border-amber-300 !bg-amber-50">
                  <p className="text-sm font-semibold text-amber-800">⚠ {alertesStock.length} article(s) sous le seuil d'alerte de stock</p>
                </Card>
              </Link>
            )}

            {produitsAPerte.length > 0 && (
              <Card className="!border-red-300 !bg-red-50">
                <p className="text-sm font-semibold text-red-800">⚠ Vente à perte sur la période</p>
                <ul className="mt-1 flex flex-col gap-0.5">
                  {produitsAPerte.map((p) => (
                    <li key={p.label} className="text-sm text-red-700">
                      {p.label} : marge {formatFCFA(p.marge)}
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            <div className="grid grid-cols-2 gap-3">
              <StatTile label="Chiffre d'affaires" value={formatFCFA(ca)} />
              <StatTile label="Marge" value={formatFCFA(marge)} tone={marge < 0 ? 'bad' : 'good'} />
              <StatTile label="Total achats" value={formatFCFA(totalAchats)} />
              <StatTile label="Solde de caisse" value={formatFCFA(solde)} tone={solde < 0 ? 'bad' : 'default'} />
            </div>

            {chartData.length > 0 && (
              <Card>
                <p className="mb-3 text-sm font-semibold text-slate-700">Évolution ventes / achats</p>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ left: -20, right: 8, top: 4, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="jour" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                      <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" width={60} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                      <Tooltip formatter={(v) => formatFCFA(Number(v ?? 0))} />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Line type="monotone" dataKey="Ventes" stroke="#ea580c" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="Achats" stroke="#0f172a" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            )}

            <Card>
              <p className="mb-2 text-sm font-semibold text-slate-700">Top clients (volume)</p>
              {topClients.length === 0 ? (
                <p className="text-sm text-slate-400">Aucune vente sur la période</p>
              ) : (
                <ul className="flex flex-col gap-1.5">
                  {topClients.map((c, i) => (
                    <li key={c.nom} className="flex items-center justify-between text-sm">
                      <span className="text-slate-700">{i + 1}. {c.nom}</span>
                      <Badge>{formatLitres(c.vol)}</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card>
              <p className="mb-2 text-sm font-semibold text-slate-700">Top fournisseurs (volume)</p>
              {topFournisseurs.length === 0 ? (
                <p className="text-sm text-slate-400">Aucun achat sur la période</p>
              ) : (
                <ul className="flex flex-col gap-1.5">
                  {topFournisseurs.map((f, i) => (
                    <li key={f.nom} className="flex items-center justify-between text-sm">
                      <span className="text-slate-700">{i + 1}. {f.nom}</span>
                      <Badge>{formatLitres(f.vol)}</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            {ventesPeriode.length === 0 && achatsPeriode.length === 0 && (
              <EmptyState title="Aucune activité sur cette période" />
            )}
          </>
        )}
      </div>
    </div>
  )
}
