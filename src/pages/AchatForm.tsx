import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type ModePaiement } from '../db/db'
import { PageHeader } from '../components/Layout'
import { Button, Field, Input, Select, EmptyState } from '../components/ui'
import { enregistrerAchat } from '../lib/operations'
import { formatFCFA, todayInputValue } from '../lib/format'
import { articleLabel, LABELS_MODE_PAIEMENT } from '../lib/labels'

export default function AchatForm() {
  const navigate = useNavigate()
  const fournisseurs = useLiveQuery(() => db.fournisseurs.orderBy('nom').toArray(), [])
  const articles = useLiveQuery(() => db.articles.toArray(), [])
  const produits = useLiveQuery(() => db.produits.toArray(), [])
  const produitById = new Map((produits ?? []).map((p) => [p.id, p]))

  const [date, setDate] = useState(todayInputValue())
  const [fournisseurId, setFournisseurId] = useState<number | ''>('')
  const [articleId, setArticleId] = useState<number | ''>('')
  const [quantite, setQuantite] = useState<number | ''>('')
  const [prixUnitaire, setPrixUnitaire] = useState<number | ''>('')
  const [modePaiement, setModePaiement] = useState<ModePaiement>('especes')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  const montantTotal = Number(quantite || 0) * Number(prixUnitaire || 0)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!fournisseurId || !articleId || !quantite || !prixUnitaire) return
    setSaving(true)
    try {
      await enregistrerAchat({
        date: new Date(date).toISOString(),
        fournisseurId: Number(fournisseurId),
        articleId: Number(articleId),
        quantiteLitres: Number(quantite),
        prixUnitaire: Number(prixUnitaire),
        modePaiement,
        notes,
      })
      navigate('/achats')
    } finally {
      setSaving(false)
    }
  }

  if (fournisseurs && fournisseurs.length === 0) {
    return (
      <div>
        <PageHeader title="Nouvel achat" back />
        <div className="p-4">
          <EmptyState title="Aucun fournisseur" subtitle="Ajoutez d'abord un fournisseur (garage ou distributeur)." />
          <Link to="/fournisseurs/nouveau" className="mt-4 block text-center text-sm font-semibold text-orange-600">
            + Ajouter un fournisseur
          </Link>
        </div>
      </div>
    )
  }

  if (articles && articles.length === 0) {
    return (
      <div>
        <PageHeader title="Nouvel achat" back />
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
      <PageHeader title="Nouvel achat" back />
      <form onSubmit={onSubmit} className="flex flex-col gap-4 p-4">
        <Field label="Date">
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </Field>
        <Field label="Fournisseur">
          <Select value={fournisseurId} onChange={(e) => setFournisseurId(Number(e.target.value))} required>
            <option value="" disabled>Choisir…</option>
            {(fournisseurs ?? []).map((f) => (
              <option key={f.id} value={f.id}>{f.nom}</option>
            ))}
          </Select>
        </Field>
        <Field label="Produit">
          <Select value={articleId} onChange={(e) => setArticleId(Number(e.target.value))} required>
            <option value="" disabled>Choisir…</option>
            {(articles ?? []).map((a) => (
              <option key={a.id} value={a.id}>{articleLabel(a, produitById.get(a.produitId))}</option>
            ))}
          </Select>
        </Field>
        <Field label="Quantité (litres)">
          <Input
            type="number"
            min={0}
            step="0.01"
            inputMode="decimal"
            value={quantite}
            onChange={(e) => setQuantite(e.target.value === '' ? '' : Number(e.target.value))}
            required
          />
        </Field>
        <Field label="Prix d'achat unitaire (FCFA / litre)">
          <Input
            type="number"
            min={0}
            inputMode="decimal"
            value={prixUnitaire}
            onChange={(e) => setPrixUnitaire(e.target.value === '' ? '' : Number(e.target.value))}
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

        <div className="flex items-center justify-between rounded-lg bg-slate-100 px-4 py-3">
          <span className="text-sm font-medium text-slate-600">Montant total</span>
          <span className="text-lg font-bold text-slate-900">{formatFCFA(montantTotal)}</span>
        </div>

        <Button type="submit" fullWidth disabled={saving}>
          {saving ? 'Enregistrement…' : 'Enregistrer l\'achat'}
        </Button>
      </form>
    </div>
  )
}
