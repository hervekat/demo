import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../components/Layout'
import { Button, Field, Input, Select, Textarea } from '../components/ui'
import { enregistrerMouvementCaisse } from '../lib/operations'
import { todayInputValue } from '../lib/format'

type Categorie = 'transport' | 'frais_divers' | 'apport' | 'retrait' | 'reglement_client' | 'reglement_fournisseur'

const CATEGORIES: { value: Categorie; label: string; type: 'entree' | 'sortie' }[] = [
  { value: 'reglement_client', label: 'Règlement client (crédit encaissé)', type: 'entree' },
  { value: 'apport', label: 'Apport personnel', type: 'entree' },
  { value: 'transport', label: 'Transport / carburant', type: 'sortie' },
  { value: 'frais_divers', label: 'Frais divers', type: 'sortie' },
  { value: 'reglement_fournisseur', label: 'Règlement fournisseur (crédit payé)', type: 'sortie' },
  { value: 'retrait', label: 'Retrait personnel', type: 'sortie' },
]

export default function TresorerieForm() {
  const navigate = useNavigate()
  const [date, setDate] = useState(todayInputValue())
  const [categorie, setCategorie] = useState<Categorie>('transport')
  const [montant, setMontant] = useState<number | ''>('')
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)

  const type = CATEGORIES.find((c) => c.value === categorie)!.type

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!montant) return
    setSaving(true)
    try {
      await enregistrerMouvementCaisse({
        date: new Date(date).toISOString(),
        type,
        montant: Number(montant),
        categorie,
        description,
      })
      navigate('/tresorerie')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader title="Mouvement de caisse" back />
      <form onSubmit={onSubmit} className="flex flex-col gap-4 p-4">
        <Field label="Date">
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </Field>
        <Field label="Catégorie">
          <Select value={categorie} onChange={(e) => setCategorie(e.target.value as Categorie)}>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </Select>
        </Field>
        <Field label="Montant (FCFA)">
          <Input
            type="number"
            min={0}
            inputMode="decimal"
            value={montant}
            onChange={(e) => setMontant(e.target.value === '' ? '' : Number(e.target.value))}
            required
          />
        </Field>
        <Field label="Description (optionnel)">
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
        </Field>
        <Button type="submit" fullWidth disabled={saving}>
          {saving ? 'Enregistrement…' : `Enregistrer (${type === 'entree' ? 'entrée' : 'sortie'})`}
        </Button>
      </form>
    </div>
  )
}
