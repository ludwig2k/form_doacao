const BASE_URL = '/api'

export interface Horario {
  horario: string
  disponivel: boolean
}

export interface AgendamentoInput {
  nome_completo: string
  cpf: string
  email_institucional: string
  telefone: string
  unidade_lotacao: string
  local_unidade: string
  ja_doou_sangue: boolean
  horario: string
}

export interface Agendamento extends AgendamentoInput {
  id: number
  created_at: string
}

export interface Vaga {
  horario: string
  ocupado: boolean
  agendamento: Agendamento | null
}

export interface PainelAdmin {
  total_vagas: number
  vagas_ocupadas: number
  vagas_livres: number
  vagas: Vaga[]
}

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function parseErrorMessage(res: Response): Promise<string> {
  try {
    const body = await res.json()
    if (typeof body.detail === 'string') return body.detail
    if (Array.isArray(body.detail)) {
      return body.detail.map((item: { msg?: string }) => item.msg).join(', ')
    }
  } catch {
    // resposta sem corpo JSON
  }
  return `Erro inesperado (${res.status})`
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  })
  if (!res.ok) {
    throw new ApiError(res.status, await parseErrorMessage(res))
  }
  if (res.status === 204) return undefined as T
  return res.json()
}

export function listarHorarios(): Promise<Horario[]> {
  return request('/agendamentos/horarios')
}

export function criarAgendamento(dados: AgendamentoInput): Promise<Agendamento> {
  return request('/agendamentos', { method: 'POST', body: JSON.stringify(dados) })
}

export function cancelarAgendamento(cpf: string, horario: string): Promise<void> {
  return request('/agendamentos/cancelar', {
    method: 'POST',
    body: JSON.stringify({ cpf, horario }),
  })
}

export async function adminLogin(username: string, password: string): Promise<string> {
  const { access_token } = await request<{ access_token: string }>('/admin/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  })
  return access_token
}

export function adminPainel(token: string): Promise<PainelAdmin> {
  return request('/admin/painel', {
    headers: { Authorization: `Bearer ${token}` },
  })
}
