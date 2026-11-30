import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import { AuthProvider } from './context/AuthContext'
import { UIProvider } from './context/UIContext'
import './styles/style.css'

// HashRouter keeps URLs like /#/games, so the site works on GitHub Pages and any static host without server rules.
createRoot(document.getElementById('root')).render(
  <HashRouter>
    <AuthProvider>
      <UIProvider>
        <App />
      </UIProvider>
    </AuthProvider>
  </HashRouter>,
)
