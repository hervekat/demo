import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { PageHeader } from '../components/Layout'
import { Button, Field, Input, Card } from '../components/ui'
import { ajusterStock } from '../lib/operations'
import { formatFCFA, formatLitres } from '../lib/format'
import { articleLabel } from '../lib/labels'

export default function ArticleAjuster() {
  const { articleId } = useParams()
  const id = Number(articleId)
  const navigate = useNavigate()

  const article = useLiveQuery(() => db.articles.get(id), [id])
  const produit = useLiveQuery(() => (article ? db.produits.get(article.produitId) : undefined), [article])

  const [nouveauStock, setNouveauStock] = useState<number | ''>('')
  const [seuil, setSeuil] = useState<number | ''>('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (article) {
      setNouveauStock(article.stockActuel)
      setSeuil(article.seuilAlerte)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [article?.id])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!article || nouveauStock === '') return
    setSaving(true)
    try {
      if (Number(nouveauStock) !== article.stockActuel) {
        await ajusterStock({
          date: new Date().toISOString(),
          articleId: id,
          nouveauStock: Number(nouveauStock),
          notes: notes || 'Correction manuelle',
        })
      }
      if (seuil !== '' && Number(seuil) !== article.seuilAlerte) {
        await db.articles.update(id, { seuilAlerte: Number(seuil) })
      }
      navigate('/stock')
    } finally {
      setSaving(false)
    }
  }

  async function onSupprimer() {
    if (!article) return
    if (!confirm("Supprimer cet article ? L'historique des mouvements liés sera conservé mais l'article n'apparaîtra plus.")) return
    await db.articles.delete(id)
    navigate('/stock')
  }

  if (!article) {
    return (
      <div>
        <PageHeader title="Ajuster le stock" back />
        <p className="p-4 text-sm text-slate-400">Chargement…</p>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title="Ajuster le stock" back />
      <div className="flex flex-col gap-4 p-4">
        <Card>
          <p className="font-semibold text-slate-900">{articleLabel(article, produit)}</p>
          <p className="text-sm text-slate-500">
            Stock actuel : <span className="font-medium">{formatLitres(article.stockActuel)}</span> · CUMP {formatFCFA(article.coutMoyenPondere)}/L
          </p>
        </Card>

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <Field label="Stock réel (litres)" hint="À utiliser après un inventaire physique, une perte ou une erreur de saisie.">
            <Input
              type="number"
              min={0}
              step="0.01"
              value={nouveauStock}
              onChange={(e) => setNouveauStock(e.target.value === '' ? '' : Number(e.target.value))}
              required
            />
          </Field>
          <Field label="Seuil d'alerte (litres)">
            <Input
              type="number"
              min={0}
              value={seuil}
              onChange={(e) => setSeuil(e.target.value === '' ? '' : Number(e.target.value))}
            />
          </Field>
          <Field label="Motif (optionnel)">
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ex: inventaire, fuite, casse…" />
          </Field>

          <Button type="submit" fullWidth disabled={saving}>
            {saving ? 'Enregistrement…' : 'Enregistrer'}
          </Button>
          <Button type="button" variant="danger" fullWidth onClick={onSupprimer}>
            Supprimer cet article
          </Button>
        </form>
      </div>
    </div>
  )
}
