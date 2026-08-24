import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type TypeFournisseur } from '../db/db'
import { PageHeader } from '../components/Layout'
import { Button, Field, Input, Select, Textarea, Card, StatTile, EmptyState } from '../components/ui'
import { formatDate, formatFCFA, formatLitres } from '../lib/format'
import { articleLabel, LABELS_TYPE_FOURNISSEUR } from '../lib/labels'

export default function FournisseurDetail() {
  const { id } = useParams()
  const fournisseurId = Number(id)
  const navigate = useNavigate()

  const fournisseur = useLiveQuery(() => db.fournisseurs.get(fournisseurId), [fournisseurId])
  const achats = useLiveQuery(
    () => db.achats.where('fournisseurId').equals(fournisseurId).reverse().sortBy('date'),
    [fournisseurId],
  )
  const articles = useLiveQuery(() => db.articles.toArray(), [])
  const produits = useLiveQuery(() => db.produits.toArray(), [])
  const articleById = new Map((articles ?? []).map((a) => [a.id, a]))
  const produitById = new Map((produits ?? []).map((p) => [p.id, p]))

  const [nom, setNom] = useState('')
  const [telephone, setTelephone] = useState('')
  const [quartier, setQuartier] = useState('')
  const [type, setType] = useState<TypeFournisseur>('distributeur')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (fournisseur) {
      setNom(fournisseur.nom)
      setTelephone(fournisseur.telephone)
      setQuartier(fournisseur.quartier)
      setType(fournisseur.type)
      setNotes(fournisseur.notes)
    }
  }, [fournisseur])

  const volumeTotal = (achats ?? []).reduce((s, a) => s + a.quantiteLitres, 0)
  const montantTotal = (achats ?? []).reduce((s, a) => s + a.montantTotal, 0)

  async function onSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await db.fournisseurs.update(fournisseurId, { nom: nom.trim(), telephone: telephone.trim(), quartier: quartier.trim(), type, notes })
    } finally {
      setSaving(false)
    }
  }

  async function onDelete() {
    if (!confirm("Supprimer ce fournisseur ? L'historique des achats sera conservé.")) return
    await db.fournisseurs.delete(fournisseurId)
    navigate('/fournisseurs')
  }

  if (!fournisseur) {
    return (
      <div>
        <PageHeader title="Fournisseur" back />
        <p className="p-4 text-sm text-slate-400">Chargement…</p>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title={fournisseur.nom} back />
      <div className="flex flex-col gap-4 p-4">
        <div className="grid grid-cols-2 gap-3">
          <StatTile label="Volume total acheté" value={formatLitres(volumeTotal)} />
          <StatTile label="Montant total" value={formatFCFA(montantTotal)} />
        </div>

        <Card>
          <p className="mb-3 text-sm font-semibold text-slate-700">Fiche fournisseur</p>
          <form onSubmit={onSave} className="flex flex-col gap-3">
            <Field label="Nom"><Input value={nom} onChange={(e) => setNom(e.target.value)} required /></Field>
            <Field label="Type">
              <Select value={type} onChange={(e) => setType(e.target.value as TypeFournisseur)}>
                {Object.entries(LABELS_TYPE_FOURNISSEUR).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </Select>
            </Field>
            <Field label="Téléphone"><Input value={telephone} onChange={(e) => setTelephone(e.target.value)} type="tel" /></Field>
            <Field label="Quartier / Adresse"><Input value={quartier} onChange={(e) => setQuartier(e.target.value)} /></Field>
            <Field label="Notes"><Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} /></Field>
            <div className="flex gap-2">
              <Button type="submit" disabled={saving}>{saving ? 'Enregistrement…' : 'Enregistrer'}</Button>
              <Button type="button" variant="danger" onClick={onDelete}>Supprimer</Button>
            </div>
          </form>
        </Card>

        <div>
          <p className="mb-2 text-sm font-semibold text-slate-700">Historique des achats</p>
          {achats && achats.length === 0 && <EmptyState title="Aucun achat" />}
          <div className="flex flex-col gap-2">
            {(achats ?? []).map((a) => {
              const article = articleById.get(a.articleId)
              const produit = article ? produitById.get(article.produitId) : undefined
              return (
                <Card key={a.id} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{articleLabel(article, produit)}</p>
                    <p className="text-xs text-slate-400">{formatDate(a.date)} · {formatLitres(a.quantiteLitres)}</p>
                  </div>
                  <p className="font-semibold text-slate-900">{formatFCFA(a.montantTotal)}</p>
                </Card>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
