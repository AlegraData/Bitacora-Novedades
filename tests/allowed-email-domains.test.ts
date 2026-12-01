import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import {
  DEFAULT_ALLOWED_EMAIL_DOMAINS,
  allowedEmailDomains,
  isAllowedEmail,
} from '@/lib/allowed-email-domains'

const sinConfig = {} as Record<string, string | undefined>

test('por defecto entran @alegra.com y @alanube.com (misma organización de Google)', () => {
  assert.deepEqual([...DEFAULT_ALLOWED_EMAIL_DOMAINS], ['alegra.com', 'alanube.com'])
  assert.equal(isAllowedEmail('ana@alegra.com', sinConfig), true)
  assert.equal(isAllowedEmail('mario.florez@alanube.com', sinConfig), true)
  assert.equal(isAllowedEmail('  Mario.Florez@ALANUBE.com ', sinConfig), true)
})

test('se compara el dominio exacto, no "termina en"', () => {
  for (const email of [
    'alguien@gmail.com',
    'alguien@evilalegra.com',
    'alguien@alegra.com.evil.co',
    'alguien@sub.alanube.com',
    'alegra.com',
    '@alegra.com',
    'alguien@',
    '',
    null,
    undefined,
  ]) {
    assert.equal(isAllowedEmail(email as string | null | undefined, sinConfig), false, String(email))
  }
})

test('ALLOWED_EMAIL_DOMAINS reemplaza la lista (y tolera espacios, mayúsculas y "@")', () => {
  const env = { ALLOWED_EMAIL_DOMAINS: ' @Alegra.com , ' }
  assert.deepEqual(allowedEmailDomains(env), ['alegra.com'])
  assert.equal(isAllowedEmail('ana@alegra.com', env), true)
  assert.equal(isAllowedEmail('mario@alanube.com', env), false)
  assert.deepEqual(allowedEmailDomains({ ALLOWED_EMAIL_DOMAINS: ' , ' }), ['alegra.com', 'alanube.com'])
})

test('el login no tiene otro filtro de dominio escrito a mano', () => {
  const callback = readFileSync(join(process.cwd(), 'src/app/auth/callback/route.ts'), 'utf8')
  assert.match(callback, /isAllowedEmail\(data\.user\?\.email\)/)
  const hardcoded: string[] = []
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name)
      if (statSync(path).isDirectory()) walk(path)
      else if (/\.(ts|tsx)$/.test(name) && /endsWith\(\s*['"`]@alegra\.com/.test(readFileSync(path, 'utf8'))) hardcoded.push(path)
    }
  }
  walk(join(process.cwd(), 'src'))
  assert.deepEqual(hardcoded, [], 'usa isAllowedEmail en vez de endsWith("@alegra.com")')
})
