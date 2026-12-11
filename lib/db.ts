/**
 * Adaptador do banco de dados dos autônomos.
 *
 * Os dados são enviados por HTTP (POST, JSON) para o endpoint configurado nas
 * variáveis de ambiente (Netlify → Site configuration → Environment variables):
 *
 *   WORKERS_DB_URL    URL que recebe o cadastro
 *                     (ex.: https://SEU-PROJETO.supabase.co/rest/v1/autonomos)
 *   WORKERS_DB_TOKEN  chave secreta enviada como `Authorization: Bearer ...`
 *                     e também como `apikey` (formato do Supabase)
 *
 * Para usar outro banco (Firebase, Postgres, MongoDB...), troque apenas o corpo
 * de `saveWorker`. O restante do app não muda.
 *
 * IMPORTANTE: este módulo roda só no servidor. Nunca coloque a chave em
 * variáveis `NEXT_PUBLIC_*`.
 */

export type WorkerRecord = {
  nome: string
  documento_rg: string
  email: string
  telefone: string
  categorias: string[]
  cidade: string
  bairro: string
  /** Selfie em data URL (JPEG). Prefira guardar em storage privado do seu banco. */
  foto_base64: string
  consentimento_lgpd_em: string
  criado_em: string
  status: 'pendente'
}

export type SaveResult = { ok: true } | { ok: false; reason: 'not_configured' | 'failed' }

export async function saveWorker(record: WorkerRecord): Promise<SaveResult> {
  const url = process.env.WORKERS_DB_URL
  const token = process.env.WORKERS_DB_TOKEN
  if (!url || !token) return { ok: false, reason: 'not_configured' }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        apikey: token,
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(record),
      signal: AbortSignal.timeout(15_000),
      cache: 'no-store',
    })
    return res.ok ? { ok: true } : { ok: false, reason: 'failed' }
  } catch {
    return { ok: false, reason: 'failed' }
  }
}
