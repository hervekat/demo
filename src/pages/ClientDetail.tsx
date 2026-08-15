import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type TypeClient } from '../db/db'
import { PageHeader } from '../components/Layout'
import { Button, Field, Input, Select, Textarea, Card, StatTile, EmptyState, Badge } from '../components/ui'
import { formatDate, formatFCFA, formatLitres } from '../lib/format'
import { articleLabel, LABELS_TYPE_CLIENT } from '../lib/labels'

export default function ClientDetail() {
  const { id } = useParams()
  const clientId = Number(id)
  const navigate = useNavigate()

  const client = useLiveQuery(() => db.clients.get(clientId), [clientId])
  const ventes = useLiveQuery(() => db.ventes.where('clientId').equals(clientId).reverse().sortBy('date'), [clientId])
  const articles = useLiveQuery(() => db.articles.toArray(), [])
  const produits = useLiveQuery(() => db.produits.toArray(), [])
  const articleById = new Map((articles ?? []).map((a) => [a.id, a]))
  const produitById = new Map((produits ?? []).map((p) => [p.id, p]))

  const [nom, setNom] = useState('')
  const [telephone, setTelephone] = useState('')
  const [quartier, setQuartier] = useState('')
  const [type, setType] = useState<TypeClient>('garage')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (client) {
      setNom(client.nom)
      setTelephone(client.telephone)
      setQuartier(client.quartier)
      setType(client.type)
      setNotes(client.notes)
    }
  }, [client])

  const volumeTotal = (ventes ?? []).reduce((s, v) => s + v.quantiteLitres, 0)
  const montantTotal = (ventes ?? []).reduce((s, v) => s + v.montantTotal, 0)
  const margeTotal = (ventes ?? []).reduce((s, v) => s + v.marge, 0)

  async function onSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await db.clients.update(clientId, { nom: nom.trim(), telephone: telephone.trim(), quartier: quartier.trim(), type, notes })
    } finally {
      setSaving(false)
    }
  }

  async function onDelete() {
    if (!confirm("Supprimer ce client ? L'historique des ventes sera conservé.")) return
    await db.clients.delete(clientId)
    navigate('/clients')
  }

  if (!client) {
    return (
      <div>
        <PageHeader title="Client" back />
        <p className="p-4 text-sm text-slate-400">Chargement…</p>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title={client.nom} back />
      <div className="flex flex-col gap-4 p-4">
        <div className="grid grid-cols-2 gap-3">
          <StatTile label="Volume total acheté" value={formatLitres(volumeTotal)} />
          <StatTile label="Chiffre d'affaires" value={formatFCFA(montantTotal)} />
          <StatTile label="Marge générée" value={formatFCFA(margeTotal)} tone={margeTotal < 0 ? 'bad' : 'good'} />
        </div>

        <Card>
          <p className="mb-3 text-sm font-semibold text-slate-700">Fiche client</p>
          <form onSubmit={onSave} className="flex flex-col gap-3">
            <Field label="Nom"><Input value={nom} onChange={(e) => setNom(e.target.value)} required /></Field>
            <Field label="Type">
              <Select value={type} onChange={(e) => setType(e.target.value as TypeClient)}>
                {Object.entries(LABELS_TYPE_CLIENT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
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
          <p className="mb-2 text-sm font-semibold text-slate-700">Historique des ventes</p>
          {ventes && ventes.length === 0 && <EmptyState title="Aucune vente" />}
          <div className="flex flex-col gap-2">
            {(ventes ?? []).map((v) => {
              const article = articleById.get(v.articleId)
              const produit = article ? produitById.get(article.produitId) : undefined
              return (
                <Card key={v.id} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{articleLabel(article, produit)}</p>
                    <p className="text-xs text-slate-400">{formatDate(v.date)} · {formatLitres(v.quantiteLitres)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-900">{formatFCFA(v.montantTotal)}</p>
                    <Badge tone={v.marge < 0 ? 'bad' : 'good'}>{formatFCFA(v.marge)}</Badge>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
