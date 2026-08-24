import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { db, type TypeFournisseur } from '../db/db'
import { PageHeader } from '../components/Layout'
import { Button, Field, Input, Select, Textarea } from '../components/ui'
import { LABELS_TYPE_FOURNISSEUR } from '../lib/labels'

export default function FournisseurForm() {
  const navigate = useNavigate()
  const [nom, setNom] = useState('')
  const [telephone, setTelephone] = useState('')
  const [quartier, setQuartier] = useState('')
  const [type, setType] = useState<TypeFournisseur>('distributeur')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!nom.trim()) return
    setSaving(true)
    try {
      await db.fournisseurs.add({
        id: undefined as unknown as number,
        nom: nom.trim(),
        telephone: telephone.trim(),
        quartier: quartier.trim(),
        type,
        notes,
        createdAt: new Date().toISOString(),
      })
      navigate('/fournisseurs')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader title="Nouveau fournisseur" back />
      <form onSubmit={onSubmit} className="flex flex-col gap-4 p-4">
        <Field label="Nom">
          <Input value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Ex: Garage Kodjo, SODIGAZ…" required />
        </Field>
        <Field label="Type">
          <Select value={type} onChange={(e) => setType(e.target.value as TypeFournisseur)}>
            {Object.entries(LABELS_TYPE_FOURNISSEUR).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </Select>
        </Field>
        <Field label="Téléphone">
          <Input value={telephone} onChange={(e) => setTelephone(e.target.value)} type="tel" placeholder="+228 90 00 00 00" />
        </Field>
        <Field label="Quartier / Adresse">
          <Input value={quartier} onChange={(e) => setQuartier(e.target.value)} placeholder="Ex: Adidogomé, Lomé" />
        </Field>
        <Field label="Notes (optionnel)">
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
        </Field>
        <Button type="submit" fullWidth disabled={saving}>
          {saving ? 'Enregistrement…' : 'Enregistrer'}
        </Button>
      </form>
    </div>
  )
}
