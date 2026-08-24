import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { PageHeader } from '../components/Layout'
import { Card, EmptyState, FabLink, StatTile, Badge } from '../components/ui'
import { formatDateHeure, formatFCFA } from '../lib/format'
import { LABELS_CATEGORIE_TRESORERIE } from '../lib/labels'

export default function Tresorerie() {
  const mouvements = useLiveQuery(() => db.mouvementsTresorerie.orderBy('date').reverse().toArray(), [])

  const solde = (mouvements ?? []).reduce((s, m) => s + (m.type === 'entree' ? m.montant : -m.montant), 0)
  const totalEntrees = (mouvements ?? []).filter((m) => m.type === 'entree').reduce((s, m) => s + m.montant, 0)
  const totalSorties = (mouvements ?? []).filter((m) => m.type === 'sortie').reduce((s, m) => s + m.montant, 0)

  return (
    <div>
      <PageHeader title="Trésorerie" back />
      <div className="flex flex-col gap-4 p-4">
        <Card className="!bg-slate-900">
          <p className="text-xs font-medium text-slate-300">Solde de caisse</p>
          <p className={`text-3xl font-bold tabular-nums ${solde < 0 ? 'text-red-400' : 'text-white'}`}>{formatFCFA(solde)}</p>
        </Card>
        <div className="grid grid-cols-2 gap-3">
          <StatTile label="Total entrées" value={formatFCFA(totalEntrees)} tone="good" />
          <StatTile label="Total sorties" value={formatFCFA(totalSorties)} tone="bad" />
        </div>

        <div>
          <p className="mb-2 text-sm font-semibold text-slate-700">Mouvements</p>
          {mouvements && mouvements.length === 0 && <EmptyState title="Aucun mouvement de caisse" />}
          <div className="flex flex-col gap-2">
            {(mouvements ?? []).map((m) => (
              <Card key={m.id} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-800">
                    {LABELS_CATEGORIE_TRESORERIE[m.categorie]}
                    {m.description && <span className="text-slate-400"> · {m.description}</span>}
                  </p>
                  <p className="text-xs text-slate-400">{formatDateHeure(m.date)}</p>
                </div>
                <Badge tone={m.type === 'entree' ? 'good' : 'bad'}>
                  {m.type === 'entree' ? '+' : '-'}{formatFCFA(m.montant)}
                </Badge>
              </Card>
            ))}
          </div>
        </div>
      </div>
      <FabLink to="/tresorerie/nouveau" label="+ Mouvement" />
    </div>
  )
}
