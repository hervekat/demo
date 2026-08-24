import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { db, LABELS_FORMAT, type FormatArticle, type TypeProduit } from '../db/db'
import { PageHeader } from '../components/Layout'
import { Button, Field, Input, Select, Card } from '../components/ui'

const TOUS_FORMATS: FormatArticle[] = ['1L', '5L', '20L', '25L', 'fut208L', 'vrac']

export default function ProduitForm() {
  const navigate = useNavigate()
  const [type, setType] = useState<TypeProduit>('neuve')
  const [marque, setMarque] = useState('')
  const [qualite, setQualite] = useState('')
  const [formats, setFormats] = useState<Record<FormatArticle, boolean>>({
    '1L': false,
    '5L': false,
    '20L': true,
    '25L': false,
    fut208L: false,
    vrac: false,
  })
  const [seuils, setSeuils] = useState<Record<FormatArticle, number>>({
    '1L': 24,
    '5L': 50,
    '20L': 100,
    '25L': 100,
    fut208L: 208,
    vrac: 200,
  })
  const [saving, setSaving] = useState(false)

  const formatsChoisis = TOUS_FORMATS.filter((f) => formats[f])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (formatsChoisis.length === 0) {
      alert('Choisissez au moins un format de conditionnement.')
      return
    }
    setSaving(true)
    try {
      const produitId = await db.produits.add({
        id: undefined as unknown as number,
        type,
        marque: marque.trim(),
        qualite: qualite.trim(),
        notes: '',
        createdAt: new Date().toISOString(),
      })
      await db.articles.bulkAdd(
        formatsChoisis.map((format) => ({
          id: undefined as unknown as number,
          produitId,
          format,
          stockActuel: 0,
          coutMoyenPondere: 0,
          seuilAlerte: seuils[format],
        })),
      )
      navigate('/stock')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader title="Nouveau produit" back />
      <form onSubmit={onSubmit} className="flex flex-col gap-4 p-4">
        <Field label="Type d'huile">
          <Select value={type} onChange={(e) => setType(e.target.value as TypeProduit)}>
            <option value="neuve">Neuve</option>
            <option value="usagee">Usagée</option>
          </Select>
        </Field>
        <Field label="Marque" hint="Ex: Total, Mobil, Shell — ou laissez vide pour l'usagée">
          <Input value={marque} onChange={(e) => setMarque(e.target.value)} placeholder="Total" />
        </Field>
        <Field label="Qualité / grade" hint="Ex: 15W40, 20W50">
          <Input value={qualite} onChange={(e) => setQualite(e.target.value)} placeholder="20W50" />
        </Field>

        <Card className="flex flex-col gap-3">
          <p className="text-sm font-semibold text-slate-700">Formats de conditionnement</p>
          {TOUS_FORMATS.map((f) => (
            <div key={f} className="flex items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={formats[f]}
                  onChange={(e) => setFormats((s) => ({ ...s, [f]: e.target.checked }))}
                  className="h-4 w-4 accent-orange-600"
                />
                {LABELS_FORMAT[f]}
              </label>
              {formats[f] && (
                <Input
                  type="number"
                  min={0}
                  value={seuils[f]}
                  onChange={(e) => setSeuils((s) => ({ ...s, [f]: Number(e.target.value) }))}
                  className="w-24 py-1.5 text-right"
                  aria-label={`Seuil d'alerte ${LABELS_FORMAT[f]}`}
                />
              )}
            </div>
          ))}
          <p className="text-xs text-slate-400">Le chiffre à droite est le seuil (en litres) qui déclenche l'alerte de stock bas.</p>
        </Card>

        <Button type="submit" fullWidth disabled={saving}>
          {saving ? 'Enregistrement…' : 'Créer le produit'}
        </Button>
      </form>
    </div>
  )
}
