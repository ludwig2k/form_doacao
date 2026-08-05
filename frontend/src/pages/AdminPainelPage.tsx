import { Fragment, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiError, adminPainel, type PainelAdmin, type Vaga } from '../api'
import { clearAdminToken, getAdminToken } from '../auth'
import { formatCpf } from '../cpf'

type Filtro = 'todos' | 'ocupados' | 'livres'

export function AdminPainelPage() {
  const [painel, setPainel] = useState<PainelAdmin | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const [expandidos, setExpandidos] = useState<Set<string>>(new Set())
  const navigate = useNavigate()

  const alternarExpandido = (horario: string) => {
    setExpandidos((atual) => {
      const proximo = new Set(atual)
      if (proximo.has(horario)) {
        proximo.delete(horario)
      } else {
        proximo.add(horario)
      }
      return proximo
    })
  }

  const carregar = () => {
    const token = getAdminToken()
    if (!token) return
    adminPainel(token)
      .then(setPainel)
      .catch((err) => {
        if (err instanceof ApiError && err.status === 401) {
          clearAdminToken()
          navigate('/admin/login')
          return
        }
        setErro('Não foi possível carregar o painel.')
      })
  }

  useEffect(carregar, [navigate])

  const sair = () => {
    clearAdminToken()
    navigate('/admin/login')
  }

  const vagasFiltradas = (vagas: Vaga[]): Vaga[] => {
    if (filtro === 'ocupados') return vagas.filter((v) => v.ocupado)
    if (filtro === 'livres') return vagas.filter((v) => !v.ocupado)
    return vagas
  }

  if (erro) {
    return <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>
  }

  if (!painel) {
    return <p className="text-sm text-slate-500">Carregando painel...</p>
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Painel de agendamentos</h1>
        <button
          type="button"
          onClick={sair}
          className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
        >
          Sair
        </button>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Total de vagas</p>
          <p className="text-2xl font-semibold text-slate-900">{painel.total_vagas}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Ocupadas</p>
          <p className="text-2xl font-semibold text-red-600">{painel.vagas_ocupadas}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Livres</p>
          <p className="text-2xl font-semibold text-green-600">{painel.vagas_livres}</p>
        </div>
      </div>

      <div className="mt-6 flex gap-2">
        {([
          ['todos', 'Todos'],
          ['ocupados', 'Ocupados'],
          ['livres', 'Livres'],
        ] as const).map(([valor, rotulo]) => (
          <button
            key={valor}
            type="button"
            onClick={() => setFiltro(valor)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium ${
              filtro === valor ? 'bg-slate-800 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'
            }`}
          >
            {rotulo}
          </button>
        ))}
      </div>

      <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-3 py-2 text-left font-medium text-slate-600">Horário</th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">Status</th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">Nome</th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">Local da unidade</th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">Telefone</th>
              <th className="px-3 py-2 text-left font-medium text-slate-600">
                <span className="sr-only">Detalhes</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {vagasFiltradas(painel.vagas).map((vaga) => {
              const expandido = expandidos.has(vaga.horario)
              const agendamento = vaga.agendamento
              return (
                <Fragment key={vaga.horario}>
                  <tr>
                    <td className="px-3 py-2 font-medium text-slate-800">{vaga.horario}</td>
                    <td className="px-3 py-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          vaga.ocupado ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {vaga.ocupado ? 'Ocupado' : 'Livre'}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-slate-700">{agendamento?.nome_completo ?? '—'}</td>
                    <td className="px-3 py-2 text-slate-700">{agendamento?.local_unidade ?? '—'}</td>
                    <td className="px-3 py-2 text-slate-700">{agendamento?.telefone ?? '—'}</td>
                    <td className="px-3 py-2 text-right">
                      {agendamento && (
                        <button
                          type="button"
                          onClick={() => alternarExpandido(vaga.horario)}
                          className="text-xs font-medium text-red-700 hover:underline"
                        >
                          {expandido ? 'Ocultar' : 'Ver detalhes'}
                        </button>
                      )}
                    </td>
                  </tr>
                  {expandido && agendamento && (
                    <tr>
                      <td colSpan={6} className="bg-slate-50 px-3 py-3">
                        <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
                          <div>
                            <dt className="text-xs text-slate-500">CPF</dt>
                            <dd className="text-slate-800">{formatCpf(agendamento.cpf)}</dd>
                          </div>
                          <div>
                            <dt className="text-xs text-slate-500">E-mail institucional</dt>
                            <dd className="text-slate-800">{agendamento.email_institucional}</dd>
                          </div>
                          <div>
                            <dt className="text-xs text-slate-500">Unidade de lotação</dt>
                            <dd className="text-slate-800">{agendamento.unidade_lotacao}</dd>
                          </div>
                          <div>
                            <dt className="text-xs text-slate-500">Já doou sangue antes?</dt>
                            <dd className="text-slate-800">{agendamento.ja_doou_sangue ? 'Sim' : 'Não'}</dd>
                          </div>
                          <div>
                            <dt className="text-xs text-slate-500">Agendado em</dt>
                            <dd className="text-slate-800">
                              {new Date(agendamento.created_at).toLocaleString('pt-BR')}
                            </dd>
                          </div>
                        </dl>
                      </td>
                    </tr>
                  )}
                </Fragment>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
