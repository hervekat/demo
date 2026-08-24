import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router-dom'
import { db } from '../db/db'
import { PageHeader } from '../components/Layout'
import { Card, EmptyState, FabLink, Badge } from '../components/ui'
import { LABELS_TYPE_CLIENT } from '../lib/labels'

export default function Clients() {
  const clients = useLiveQuery(() => db.clients.orderBy('nom').toArray(), [])

  return (
    <div>
      <PageHeader title="Clients" back />
      <div className="flex flex-col gap-3 p-4">
        {clients && clients.length === 0 && (
          <EmptyState title="Aucun client" subtitle="Garages, stations-service, recycleurs, particuliers." />
        )}
        {(clients ?? []).map((c) => (
          <Link key={c.id} to={`/clients/${c.id}`}>
            <Card className="flex items-center justify-between">
              <div>
                <p className="font-medium text-slate-900">{c.nom}</p>
                <p className="text-sm text-slate-500">{c.telephone || 'Pas de téléphone'}</p>
              </div>
              <Badge tone={c.type === 'recycleur' ? 'good' : 'default'}>{LABELS_TYPE_CLIENT[c.type]}</Badge>
            </Card>
          </Link>
        ))}
      </div>
      <FabLink to="/clients/nouveau" label="+ Nouveau client" />
    </div>
  )
}
