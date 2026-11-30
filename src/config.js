// Admin sign-in used by /admin. This is a FRONTEND-ONLY project, so these values are
// visible to anyone who opens the built JavaScript. They only gate the demo admin UI.
// Override them with a local .env file (see .env.example) before you deploy.
export const ADMIN = {
  username: import.meta.env.VITE_ADMIN_USER || 'admin',
  password: import.meta.env.VITE_ADMIN_PASS || 'arena@2026',
}

// Demo starting numbers so a fresh site does not look empty. Set all to 0 for real-only numbers.
export const DEMO_BASE = { players: 1200, tournaments: 45, joins: 3800 }

export const asset = (p) => `${import.meta.env.BASE_URL}${p}`.replace(/\/\//g, '/').replace(/^\.\//, './')
