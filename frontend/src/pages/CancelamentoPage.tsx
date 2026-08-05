import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ApiError, cancelarAgendamento } from '../api'
import { formatCpf, isValidCpf, onlyDigits } from '../cpf'

export function CancelamentoPage() {
  const [cpf, setCpf] = useState('')
  const [horario, setHorario] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [cancelado, setCancelado] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setErro(null)

    if (!isValidCpf(cpf)) {
      setErro('Informe um CPF válido.')
      return
    }
    if (!/^\d{2}:\d{2}$/.test(horario)) {
      setErro('Informe o horário agendado no formato HH:MM.')
      return
    }

    setEnviando(true)
    try {
      await cancelarAgendamento(onlyDigits(cpf), horario)
      setCancelado(true)
    } catch (err) {
      setErro(err instanceof ApiError ? err.message : 'Erro inesperado ao cancelar. Tente novamente.')
    } finally {
      setEnviando(false)
    }
  }

  if (cancelado) {
    return (
      <div className="mx-auto max-w-md rounded-lg border border-green-200 bg-green-50 p-6 text-center">
        <h2 className="text-lg font-semibold text-green-800">Agendamento cancelado</h2>
        <p className="mt-2 text-sm text-slate-700">
          O horário foi liberado e já está disponível para outra pessoa.
        </p>
        <Link
          to="/"
          className="mt-5 inline-block rounded-md bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          Voltar ao início
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-2xl font-semibold text-slate-900">Cancelar agendamento</h1>
      <p className="mt-1 text-sm text-slate-600">
        Informe o CPF e o horário utilizados no agendamento para liberar a vaga.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">CPF</span>
          <input
            required
            inputMode="numeric"
            placeholder="000.000.000-00"
            value={formatCpf(cpf)}
            onChange={(e) => setCpf(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">Horário agendado</span>
          <input
            required
            type="time"
            value={horario}
            onChange={(e) => setHorario(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
          />
        </label>

        {erro && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}

        <button
          type="submit"
          disabled={enviando}
          className="w-full rounded-md bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {enviando ? 'Cancelando...' : 'Cancelar agendamento'}
        </button>
      </form>
    </div>
  )
}
