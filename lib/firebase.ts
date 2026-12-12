const API_KEY = 'AIzaSyAyAhAicLeQDIvf0YZB1haAmySUg1IBohM'
const PROJECT_ID = 'obrafacil-1f547'
const AUTH_ENDPOINT = 'https://identitytoolkit.googleapis.com/v1'
const FIRESTORE_ENDPOINT = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`
const STORAGE_KEY = 'obrafacil.auth'

export type ObraFacilUser = {
  uid: string
  email: string
  displayName: string
  idToken: string
  refreshToken: string
  expiresAt: number
}

type AuthResponse = {
  localId: string
  email: string
  idToken: string
  refreshToken: string
  expiresIn: string
}

function storeUser(user: ObraFacilUser) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
  window.dispatchEvent(new Event('obrafacil-auth-change'))
}

export function getCurrentUser(): ObraFacilUser | null {
  if (typeof window === 'undefined') return null
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value ? JSON.parse(value) as ObraFacilUser : null
  } catch {
    return null
  }
}

async function authRequest(method: string, email: string, password: string) {
  const response = await fetch(`${AUTH_ENDPOINT}/accounts:${method}?key=${API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email.trim(), password, returnSecureToken: true }),
  })
  const data = await response.json()
  if (!response.ok) {
    const code = data?.error?.message as string | undefined
    const messages: Record<string, string> = {
      EMAIL_EXISTS: 'Este e-mail já está cadastrado.',
      INVALID_EMAIL: 'Informe um e-mail válido.',
      WEAK_PASSWORD: 'A senha precisa ter pelo menos 6 caracteres.',
      EMAIL_NOT_FOUND: 'Não existe uma conta com este e-mail.',
      INVALID_PASSWORD: 'Senha incorreta.',
      INVALID_LOGIN_CREDENTIALS: 'E-mail ou senha incorretos.',
      USER_DISABLED: 'Esta conta foi desativada.',
      TOO_MANY_ATTEMPTS_TRY_LATER: 'Muitas tentativas. Tente novamente mais tarde.',
      OPERATION_NOT_ALLOWED: 'Ative o provedor E-mail/senha no Firebase Authentication.',
    }
    throw new Error(messages[code ?? ''] ?? 'Não foi possível autenticar. Confira os dados e tente novamente.')
  }
  return data as AuthResponse
}

async function readProfile(auth: AuthResponse) {
  const response = await fetch(`${FIRESTORE_ENDPOINT}/users/${auth.localId}`, {
    headers: { Authorization: `Bearer ${auth.idToken}` },
  })
  if (!response.ok) return ''
  const data = await response.json()
  return (data.fields?.displayName?.stringValue as string | undefined) ?? ''
}

async function writeProfile(auth: AuthResponse, displayName: string) {
  const response = await fetch(`${FIRESTORE_ENDPOINT}/users/${auth.localId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${auth.idToken}`,
    },
    body: JSON.stringify({
      fields: {
        uid: { stringValue: auth.localId },
        displayName: { stringValue: displayName },
        email: { stringValue: auth.email },
        role: { stringValue: 'cliente' },
        createdAt: { timestampValue: new Date().toISOString() },
      },
    }),
  })
  if (!response.ok) {
    throw new Error('A conta foi criada, mas o perfil não foi salvo. Confira se o Cloud Firestore foi criado e se as regras permitem que o usuário grave o próprio documento.')
  }
}

function toUser(auth: AuthResponse, displayName: string): ObraFacilUser {
  return {
    uid: auth.localId,
    email: auth.email,
    displayName,
    idToken: auth.idToken,
    refreshToken: auth.refreshToken,
    expiresAt: Date.now() + Number(auth.expiresIn) * 1000,
  }
}

export async function createAccount(displayName: string, email: string, password: string) {
  const auth = await authRequest('signUp', email, password)
  await writeProfile(auth, displayName.trim())
  const user = toUser(auth, displayName.trim())
  storeUser(user)
  return user
}

export async function login(email: string, password: string) {
  const auth = await authRequest('signInWithPassword', email, password)
  const name = await readProfile(auth)
  const user = toUser(auth, name || auth.email.split('@')[0])
  storeUser(user)
  return user
}

export function logout() {
  localStorage.removeItem(STORAGE_KEY)
  window.dispatchEvent(new Event('obrafacil-auth-change'))
}

export function subscribeToAuth(callback: () => void) {
  window.addEventListener('obrafacil-auth-change', callback)
  window.addEventListener('storage', callback)
  return () => {
    window.removeEventListener('obrafacil-auth-change', callback)
    window.removeEventListener('storage', callback)
  }
}
