import { NextResponse } from 'next/server'
import { categories } from '@/lib/data'
import { saveWorker } from '@/lib/db'

export const runtime = 'nodejs'

const MAX_PHOTO_CHARS = 1_200_000 // ~900 KB de imagem em base64
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHOTO_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/

// Limite simples por IP (por instância do servidor; para algo mais forte use um serviço externo).
const hits = new Map<string, number[]>()
function tooMany(ip: string) {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60 * 60 * 1000)
  recent.push(now)
  hits.set(ip, recent)
  return recent.length > 5
}

const text = (v: unknown, min: number, max: number) =>
  typeof v === 'string' && v.trim().length >= min && v.trim().length <= max ? v.trim() : null

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  if (tooMany(ip)) {
    return NextResponse.json({ error: 'Muitas tentativas. Tente novamente mais tarde.' }, { status: 429 })
  }

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Requisição inválida.' }, { status: 400 })
  }

  // Campo-armadilha para robôs: pessoas não preenchem.
  if (body.website) return NextResponse.json({ ok: true }, { status: 201 })

  const nome = text(body.nome, 5, 120)
  const documento = text(body.documento, 5, 20)
  const email = text(body.email, 5, 120)
  const telefone = typeof body.telefone === 'string' ? body.telefone.replace(/\D/g, '') : ''
  const cidade = text(body.cidade, 2, 80)
  const bairro = typeof body.bairro === 'string' ? body.bairro.trim().slice(0, 80) : ''
  const foto = typeof body.foto === 'string' ? body.foto : ''
  const cats = Array.isArray(body.categorias)
    ? body.categorias.filter((c): c is string => categories.some((x) => x.id === c))
    : []

  if (!nome) return NextResponse.json({ error: 'Informe seu nome completo.' }, { status: 400 })
  if (!documento || !/^[0-9A-Za-z.\-\s]+$/.test(documento)) {
    return NextResponse.json({ error: 'Informe um número de identidade válido.' }, { status: 400 })
  }
  if (!email || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: 'Informe um e-mail válido.' }, { status: 400 })
  }
  if (telefone.length < 10 || telefone.length > 13) {
    return NextResponse.json({ error: 'Informe um telefone com DDD.' }, { status: 400 })
  }
  if (!cidade) return NextResponse.json({ error: 'Informe sua cidade.' }, { status: 400 })
  if (cats.length === 0) {
    return NextResponse.json({ error: 'Escolha pelo menos uma especialidade.' }, { status: 400 })
  }
  if (!PHOTO_RE.test(foto) || foto.length > MAX_PHOTO_CHARS) {
    return NextResponse.json({ error: 'Envie uma foto do rosto válida (JPG, PNG ou WebP).' }, { status: 400 })
  }
  if (body.consentimento !== true) {
    return NextResponse.json({ error: 'É necessário aceitar o uso dos seus dados.' }, { status: 400 })
  }

  const now = new Date().toISOString()
  const result = await saveWorker({
    nome,
    documento_rg: documento,
    email: email.toLowerCase(),
    telefone,
    categorias: Array.from(new Set(cats)),
    cidade,
    bairro,
    foto_base64: foto,
    consentimento_lgpd_em: now,
    criado_em: now,
    status: 'pendente',
  })

  if (!result.ok) {
    // Nunca registramos o conteúdo do cadastro nos logs (dados pessoais).
    const notConfigured = result.reason === 'not_configured'
    return NextResponse.json(
      {
        error: notConfigured
          ? 'O cadastro ainda não está disponível. Tente novamente em breve.'
          : 'Não foi possível salvar seu cadastro agora. Tente novamente.',
      },
      { status: notConfigured ? 503 : 502 },
    )
  }

  return NextResponse.json({ ok: true }, { status: 201 })
}
