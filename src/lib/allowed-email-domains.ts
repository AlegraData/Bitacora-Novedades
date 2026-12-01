// Dominios de correo que pueden entrar a la Bitácora: la página web y, a través
// de la misma sesión, el MCP (el OAuth del MCP pide primero iniciar sesión aquí).
//
// alegra.com y alanube.com son dominios de la MISMA organización de Google
// Workspace; por eso el login con Google ya acepta las dos y este es el único
// filtro. Se puede cambiar sin tocar código con ALLOWED_EMAIL_DOMAINS
// ("alegra.com,alanube.com"). Entrar no da permisos: un usuario nuevo nace VIEWER.

export const DEFAULT_ALLOWED_EMAIL_DOMAINS: readonly string[] = ['alegra.com', 'alanube.com']

export function allowedEmailDomains(env: Record<string, string | undefined> = process.env): string[] {
  const configured = (env.ALLOWED_EMAIL_DOMAINS ?? '')
    .split(',')
    .map((d) => d.trim().toLowerCase().replace(/^@/, ''))
    .filter(Boolean)
  return configured.length > 0 ? configured : [...DEFAULT_ALLOWED_EMAIL_DOMAINS]
}

/** El dominio EXACTO después de la última "@" tiene que estar en la lista (no "termina en"). */
export function isAllowedEmail(
  email: string | null | undefined,
  env: Record<string, string | undefined> = process.env,
): boolean {
  if (typeof email !== 'string') return false
  const normalized = email.trim().toLowerCase()
  const at = normalized.lastIndexOf('@')
  if (at <= 0 || at === normalized.length - 1) return false
  return allowedEmailDomains(env).includes(normalized.slice(at + 1))
}
