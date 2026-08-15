import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router-dom'
import { db } from '../db/db'
import { PageHeader } from '../components/Layout'
import { Card, EmptyState, FabLink, Badge } from '../components/ui'
import { LABELS_TYPE_FOURNISSEUR } from '../lib/labels'

export default function Fournisseurs() {
  const fournisseurs = useLiveQuery(() => db.fournisseurs.orderBy('nom').toArray(), [])

  return (
    <div>
      <PageHeader title="Fournisseurs" back />
      <div className="flex flex-col gap-3 p-4">
        {fournisseurs && fournisseurs.length === 0 && (
          <EmptyState title="Aucun fournisseur" subtitle="Garages de collecte ou distributeurs de neuf." />
        )}
        {(fournisseurs ?? []).map((f) => (
          <Link key={f.id} to={`/fournisseurs/${f.id}`}>
            <Card className="flex items-center justify-between">
              <div>
                <p className="font-medium text-slate-900">{f.nom}</p>
                <p className="text-sm text-slate-500">{f.telephone || 'Pas de téléphone'}</p>
              </div>
              <Badge tone={f.type === 'distributeur' ? 'good' : 'default'}>{LABELS_TYPE_FOURNISSEUR[f.type]}</Badge>
            </Card>
          </Link>
        ))}
      </div>
      <FabLink to="/fournisseurs/nouveau" label="+ Nouveau fournisseur" />
    </div>
  )
}
