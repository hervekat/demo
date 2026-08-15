import { Link } from 'react-router-dom'
import { PageHeader } from '../components/Layout'
import { Card } from '../components/ui'
import { IconUsers, IconWallet, IconBox } from '../components/icons'

const items = [
  { to: '/fournisseurs', label: 'Fournisseurs', desc: 'Garages de collecte & distributeurs', icon: IconUsers },
  { to: '/clients', label: 'Clients', desc: 'Garages, stations, recycleurs, particuliers', icon: IconUsers },
  { to: '/tresorerie', label: 'Trésorerie', desc: 'Entrées/sorties de caisse, solde', icon: IconWallet },
  { to: '/stock/produits/nouveau', label: 'Nouveau produit', desc: "Ajouter un type d'huile au catalogue", icon: IconBox },
]

export default function Plus() {
  return (
    <div>
      <PageHeader title="Plus" />
      <div className="flex flex-col gap-3 p-4">
        {items.map(({ to, label, desc, icon: Icon }) => (
          <Link key={to} to={to}>
            <Card className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium text-slate-900">{label}</p>
                <p className="text-sm text-slate-500">{desc}</p>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
