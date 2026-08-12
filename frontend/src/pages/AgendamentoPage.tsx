import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ApiError, criarAgendamento, listarHorarios, type Horario } from '../api'
import { LOCAIS_UNIDADE } from '../constants'
import { formatCpf, formatTelefone, isValidCpf, onlyDigits } from '../cpf'
import { TimeSlotPicker } from '../components/TimeSlotPicker'

const CAMPOS_INICIAIS = {
  nome_completo: '',
  cpf: '',
  email_institucional: '',
  telefone: '',
  unidade_lotacao: '',
  local_unidade: '',
  ja_doou_sangue: '',
}

export function AgendamentoPage() {
  const [campos, setCampos] = useState(CAMPOS_INICIAIS)
  const [horario, setHorario] = useState<string | null>(null)
  const [horarios, setHorarios] = useState<Horario[]>([])
  const [carregandoHorarios, setCarregandoHorarios] = useState(true)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [confirmado, setConfirmado] = useState<string | null>(null)

  const carregarHorarios = () => {
    setCarregandoHorarios(true)
    listarHorarios()
      .then(setHorarios)
      .catch(() => setErro('Não foi possível carregar os horários. Recarregue a página.'))
      .finally(() => setCarregandoHorarios(false))
  }

  useEffect(carregarHorarios, [])

  const cpfValido = useMemo(() => campos.cpf === '' || isValidCpf(campos.cpf), [campos.cpf])

  const atualizarCampo = (campo: keyof typeof campos, valor: string) => {
    setCampos((atual) => ({ ...atual, [campo]: valor }))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setErro(null)

    if (!horario) {
      setErro('Selecione um horário para a doação.')
      return
    }
    if (!isValidCpf(campos.cpf)) {
      setErro('Informe um CPF válido.')
      return
    }
    if (campos.ja_doou_sangue === '') {
      setErro('Informe se você já doou sangue antes.')
      return
    }

    setEnviando(true)
    try {
      await criarAgendamento({
        nome_completo: campos.nome_completo,
        cpf: onlyDigits(campos.cpf),
        email_institucional: campos.email_institucional,
        telefone: onlyDigits(campos.telefone),
        unidade_lotacao: campos.unidade_lotacao,
        local_unidade: campos.local_unidade,
        ja_doou_sangue: campos.ja_doou_sangue === 'sim',
        horario,
      })
      setConfirmado(horario)
      setCampos(CAMPOS_INICIAIS)
      setHorario(null)
      carregarHorarios()
    } catch (err) {
      if (err instanceof ApiError) {
        setErro(err.message)
        if (err.status === 409) carregarHorarios()
      } else {
        setErro('Erro inesperado ao agendar. Tente novamente.')
      }
    } finally {
      setEnviando(false)
    }
  }

  if (confirmado) {
    return (
      <div className="mx-auto max-w-lg rounded-lg border border-green-200 bg-green-50 p-6 text-center">
        <h2 className="text-lg font-semibold text-green-800">Agendamento confirmado!</h2>
        <p className="mt-2 text-slate-700">
          Seu horário para doação de sangue é às <strong>{confirmado}</strong>.
        </p>
        <p className="mt-3 text-sm text-slate-600">
          Caso não possa comparecer, cancele o quanto antes em{' '}
          <Link to="/cancelar" className="font-medium text-red-700 underline">
            cancelar agendamento
          </Link>{' '}
          para liberar a vaga para outra pessoa.
        </p>
        <button
          type="button"
          onClick={() => setConfirmado(null)}
          className="mt-5 rounded-md bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          Fazer novo agendamento
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-semibold text-slate-900">Agendamento de doação de sangue</h1>
      <p className="mt-1 text-sm text-slate-600">
        Preencha seus dados e escolha um horário disponível para a doação. <br />
        Data da doação: 26/08/2026 <br />
        Local: Anexo Universitário{" "}
        <a
          href="https://www.google.com/maps/search/?api=1&query=Anexo+Universitário"
          target="_blank"
          rel="noopener noreferrer"
          title="Abrir localização no Google Maps"
          className="ml-1"
        >
          📍
        </a>
      </p>

      <div className="mt-4 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
        Se você não puder comparecer no horário escolhido,{' '}
        <Link to="/cancelar" className="font-medium underline">
          cancele o seu agendamento
        </Link>{' '}
        assim que possível para que outra pessoa possa ocupar a vaga.
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="text-sm font-medium text-slate-700">Nome completo</span>
            <input
              required
              value={campos.nome_completo}
              onChange={(e) => atualizarCampo('nome_completo', e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">CPF</span>
            <input
              required
              inputMode="numeric"
              placeholder="000.000.000-00"
              value={formatCpf(campos.cpf)}
              onChange={(e) => atualizarCampo('cpf', e.target.value)}
              className={`mt-1 w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                cpfValido
                  ? 'border-slate-300 focus:border-red-500 focus:ring-red-500'
                  : 'border-red-400 focus:border-red-500 focus:ring-red-500'
              }`}
            />
            {!cpfValido && <span className="mt-1 block text-xs text-red-600">CPF inválido</span>}
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">Telefone de contato</span>
            <input
              required
              inputMode="numeric"
              placeholder="(62) 99999-9999"
              value={formatTelefone(campos.telefone)}
              onChange={(e) => atualizarCampo('telefone', e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
            />
          </label>

          <label className="block sm:col-span-2">
            <span className="text-sm font-medium text-slate-700">E-mail institucional</span>
            <input
              required
              type="email"
              value={campos.email_institucional}
              onChange={(e) => atualizarCampo('email_institucional', e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">Unidade de lotação</span>
            <input
              required
              value={campos.unidade_lotacao}
              onChange={(e) => atualizarCampo('unidade_lotacao', e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
            />
            <p className="mb-2 text-xs text-slate-500">
              Independente da sua unidade de lotação ou do local de sua unidade, a doação será feita no anexo universitário
            </p>
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">Local da unidade</span>
            <select
              required
              value={campos.local_unidade}
              onChange={(e) => atualizarCampo('local_unidade', e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
            >
              <option value="" disabled>
                Selecione...
              </option>
              {LOCAIS_UNIDADE.map((local) => (
                <option key={local} value={local}>
                  {local}
                </option>
              ))}
            </select>
          </label>

          <fieldset className="sm:col-span-2">
            <legend className="text-sm font-medium text-slate-700">Já doou sangue antes?</legend>
            <div className="mt-1 flex gap-4">
              {[
                { value: 'sim', label: 'Sim' },
                { value: 'nao', label: 'Não' },
              ].map((opcao) => (
                <label key={opcao.value} className="flex items-center gap-1.5 text-sm text-slate-700">
                  <input
                    type="radio"
                    name="ja_doou_sangue"
                    value={opcao.value}
                    checked={campos.ja_doou_sangue === opcao.value}
                    onChange={(e) => atualizarCampo('ja_doou_sangue', e.target.value)}
                    className="text-red-600 focus:ring-red-500"
                  />
                  {opcao.label}
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div>
          <span className="text-sm font-medium text-slate-700">Horário da doação</span>
          <p className="mb-2 text-xs text-slate-500">
            Vagas de 08h00 às 15h56, a cada 4 minutos. Horários riscados já estão ocupados.
          </p>
          {carregandoHorarios ? (
            <p className="text-sm text-slate-500">Carregando horários...</p>
          ) : (
            <TimeSlotPicker horarios={horarios} value={horario} onChange={setHorario} />
          )}
        </div>

        {erro && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}

        <button
          type="submit"
          disabled={enviando}
          className="w-full rounded-md bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {enviando ? 'Agendando...' : 'Confirmar agendamento'}
        </button>
      </form>
    </div>
  )
}
