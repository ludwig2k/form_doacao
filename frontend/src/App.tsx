import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ProtectedAdminRoute } from './components/ProtectedAdminRoute'
import { AgendamentoPage } from './pages/AgendamentoPage'
import { CancelamentoPage } from './pages/CancelamentoPage'
import { AdminLoginPage } from './pages/AdminLoginPage'
import { AdminPainelPage } from './pages/AdminPainelPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<AgendamentoPage />} />
          <Route path="/cancelar" element={<CancelamentoPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedAdminRoute>
                <AdminPainelPage />
              </ProtectedAdminRoute>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
