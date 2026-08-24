import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type ModePaiement } from '../db/db'
import { PageHeader } from '../components/Layout'
import { Button, Field, Input, Select, EmptyState, Card } from '../components/ui'
import { enregistrerVente } from '../lib/operations'
import { formatFCFA, formatLitres, todayInputValue } from '../lib/format'
import { articleLabel, LABELS_MODE_PAIEMENT } from '../lib/labels'

export default function VenteForm() {
  const navigate = useNavigate()
  const clients = useLiveQuery(() => db.clients.orderBy('nom').toArray(), [])
  const articles = useLiveQuery(() => db.articles.toArray(), [])
  const produits = useLiveQuery(() => db.produits.toArray(), [])
  const produitById = new Map((produits ?? []).map((p) => [p.id, p]))

  const [date, setDate] = useState(todayInputValue())
  const [clientId, setClientId] = useState<number | ''>('')
  const [articleId, setArticleId] = useState<number | ''>('')
  const [quantite, setQuantite] = useState<number | ''>('')
  const [prixVente, setPrixVente] = useState<number | ''>('')
  const [modePaiement, setModePaiement] = useState<ModePaiement>('especes')
  const [notes, setNotes] = useState('')
  const [forcerStockNegatif, setForcerStockNegatif] = useState(false)
  const [saving, setSaving] = useState(false)

  const articleSelectionne = (articles ?? []).find((a) => a.id === articleId)
  const montantTotal = Number(quantite || 0) * Number(prixVente || 0)
  const margePrevue = articleSelectionne ? (Number(prixVente || 0) - articleSelectionne.coutMoyenPondere) * Number(quantite || 0) : 0
  const stockInsuffisant = !!articleSelectionne && Number(quantite || 0) > articleSelectionne.stockActuel

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!clientId || !articleId || !quantite || prixVente === '') return
    if (stockInsuffisant && !forcerStockNegatif) return
    setSaving(true)
    try {
      await enregistrerVente({
        date: new Date(date).toISOString(),
        clientId: Number(clientId),
        articleId: Number(articleId),
        quantiteLitres: Number(quantite),
        prixUnitaireVente: Number(prixVente),
        modePaiement,
        notes,
      })
      navigate('/ventes')
    } finally {
      setSaving(false)
    }
  }

  if (clients && clients.length === 0) {
    return (
      <div>
        <PageHeader title="Nouvelle vente" back />
        <div className="p-4">
          <EmptyState title="Aucun client" subtitle="Ajoutez d'abord un client." />
          <Link to="/clients/nouveau" className="mt-4 block text-center text-sm font-semibold text-orange-600">
            + Ajouter un client
          </Link>
        </div>
      </div>
    )
  }

  if (articles && articles.length === 0) {
    return (
      <div>
        <PageHeader title="Nouvelle vente" back />
        <div className="p-4">
          <EmptyState title="Aucun produit en catalogue" subtitle="Créez d'abord un produit avec ses formats." />
          <Link to="/stock/produits/nouveau" className="mt-4 block text-center text-sm font-semibold text-orange-600">
            + Créer un produit
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title="Nouvelle vente" back />
      <form onSubmit={onSubmit} className="flex flex-col gap-4 p-4">
        <Field label="Date">
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </Field>
        <Field label="Client">
          <Select value={clientId} onChange={(e) => setClientId(Number(e.target.value))} required>
            <option value="" disabled>Choisir…</option>
            {(clients ?? []).map((c) => (
              <option key={c.id} value={c.id}>{c.nom}</option>
            ))}
          </Select>
        </Field>
        <Field label="Produit">
          <Select value={articleId} onChange={(e) => { setArticleId(Number(e.target.value)); setForcerStockNegatif(false) }} required>
            <option value="" disabled>Choisir…</option>
            {(articles ?? []).map((a) => (
              <option key={a.id} value={a.id}>{articleLabel(a, produitById.get(a.produitId))}</option>
            ))}
          </Select>
        </Field>
        {articleSelectionne && (
          <p className="-mt-2 text-xs text-slate-400">Stock disponible : {formatLitres(articleSelectionne.stockActuel)}</p>
        )}
        <Field label="Quantité (litres)">
          <Input
            type="number"
            min={0}
            step="0.01"
            inputMode="decimal"
            value={quantite}
            onChange={(e) => { setQuantite(e.target.value === '' ? '' : Number(e.target.value)); setForcerStockNegatif(false) }}
            required
          />
        </Field>
        <Field label="Prix de vente unitaire (FCFA / litre)">
          <Input
            type="number"
            min={0}
            inputMode="decimal"
            value={prixVente}
            onChange={(e) => setPrixVente(e.target.value === '' ? '' : Number(e.target.value))}
            required
          />
        </Field>
        <Field label="Mode de paiement">
          <Select value={modePaiement} onChange={(e) => setModePaiement(e.target.value as ModePaiement)}>
            {Object.entries(LABELS_MODE_PAIEMENT).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </Select>
        </Field>
        <Field label="Notes (optionnel)">
          <Input value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>

        {stockInsuffisant && (
          <Card className="!border-red-300 !bg-red-50">
            <p className="text-sm font-medium text-red-700">
              Stock insuffisant ({formatLitres(articleSelectionne!.stockActuel)} disponible). Le stock deviendra négatif.
            </p>
            <label className="mt-2 flex items-center gap-2 text-sm text-red-700">
              <input type="checkbox" checked={forcerStockNegatif} onChange={(e) => setForcerStockNegatif(e.target.checked)} className="h-4 w-4 accent-red-600" />
              Vendre quand même
            </label>
          </Card>
        )}

        <div className="flex items-center justify-between rounded-lg bg-slate-100 px-4 py-3">
          <span className="text-sm font-medium text-slate-600">Montant total</span>
          <span className="text-lg font-bold text-slate-900">{formatFCFA(montantTotal)}</span>
        </div>
        {articleSelectionne && quantite !== '' && prixVente !== '' && (
          <div className={`flex items-center justify-between rounded-lg px-4 py-3 ${margePrevue < 0 ? 'bg-red-50' : 'bg-emerald-50'}`}>
            <span className={`text-sm font-medium ${margePrevue < 0 ? 'text-red-700' : 'text-emerald-700'}`}>Marge prévue</span>
            <span className={`text-lg font-bold ${margePrevue < 0 ? 'text-red-700' : 'text-emerald-700'}`}>{formatFCFA(margePrevue)}</span>
          </div>
        )}

        <Button type="submit" fullWidth disabled={saving || (stockInsuffisant && !forcerStockNegatif)}>
          {saving ? 'Enregistrement…' : 'Enregistrer la vente'}
        </Button>
      </form>
    </div>
  )
}
