import { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Stock = lazy(() => import('./pages/Stock'))
const ProduitForm = lazy(() => import('./pages/ProduitForm'))
const ArticleAjuster = lazy(() => import('./pages/ArticleAjuster'))
const Achats = lazy(() => import('./pages/Achats'))
const AchatForm = lazy(() => import('./pages/AchatForm'))
const Ventes = lazy(() => import('./pages/Ventes'))
const VenteForm = lazy(() => import('./pages/VenteForm'))
const Plus = lazy(() => import('./pages/Plus'))
const Fournisseurs = lazy(() => import('./pages/Fournisseurs'))
const FournisseurForm = lazy(() => import('./pages/FournisseurForm'))
const FournisseurDetail = lazy(() => import('./pages/FournisseurDetail'))
const Clients = lazy(() => import('./pages/Clients'))
const ClientForm = lazy(() => import('./pages/ClientForm'))
const ClientDetail = lazy(() => import('./pages/ClientDetail'))
const Tresorerie = lazy(() => import('./pages/Tresorerie'))
const TresorerieForm = lazy(() => import('./pages/TresorerieForm'))

function Chargement() {
  return <p className="p-4 text-sm text-slate-400">Chargement…</p>
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<Chargement />}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />

            <Route path="/stock" element={<Stock />} />
            <Route path="/stock/produits/nouveau" element={<ProduitForm />} />
            <Route path="/stock/ajuster/:articleId" element={<ArticleAjuster />} />

            <Route path="/achats" element={<Achats />} />
            <Route path="/achats/nouveau" element={<AchatForm />} />

            <Route path="/ventes" element={<Ventes />} />
            <Route path="/ventes/nouvelle" element={<VenteForm />} />

            <Route path="/plus" element={<Plus />} />

            <Route path="/fournisseurs" element={<Fournisseurs />} />
            <Route path="/fournisseurs/nouveau" element={<FournisseurForm />} />
            <Route path="/fournisseurs/:id" element={<FournisseurDetail />} />

            <Route path="/clients" element={<Clients />} />
            <Route path="/clients/nouveau" element={<ClientForm />} />
            <Route path="/clients/:id" element={<ClientDetail />} />

            <Route path="/tresorerie" element={<Tresorerie />} />
            <Route path="/tresorerie/nouveau" element={<TresorerieForm />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
