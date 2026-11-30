import { Navigate, Route, Routes } from 'react-router-dom'
import ShadowHost from '../../components/admin/ShadowHost'
import { useAuth } from '../../context/AuthContext'
import adminCss from '../../styles/admin.css?inline'
import Dashboard from './Dashboard'
import Tournaments from './Tournaments'
import AdminGames from './Games'
import Users from './Users'
import History from './History'
import HomeSlides from './HomeSlides'

/** /admin/*: login gate, then the six admin pages. Navigation lives in the main navbar. */
export default function AdminLayout() {
  const { admin } = useAuth()
  if (!admin) return <Navigate to="/login?role=admin" replace />
  return (
    <section className="view" id="v-admin" style={{ display: 'grid' }}>
      <ShadowHost css={adminCss}>
        <div id="aroot" className="emb">
          <main id="app" style={{ display: 'block' }}>
              <Routes>
                <Route index element={<Dashboard />} />
                <Route path="tournaments" element={<Tournaments />} />
                <Route path="games" element={<AdminGames />} />
                <Route path="users" element={<Users />} />
                <Route path="history" element={<History />} />
                <Route path="home" element={<HomeSlides />} />
              </Routes>
          </main>
        </div>
      </ShadowHost>
    </section>
  )
}
