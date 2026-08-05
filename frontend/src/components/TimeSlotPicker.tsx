import type { Horario } from '../api'

interface Props {
  horarios: Horario[]
  value: string | null
  onChange: (horario: string) => void
  disabled?: boolean
}

function agruparPorHora(horarios: Horario[]): Map<string, Horario[]> {
  const grupos = new Map<string, Horario[]>()
  for (const h of horarios) {
    const hora = h.horario.slice(0, 2)
    const grupo = grupos.get(hora) ?? []
    grupo.push(h)
    grupos.set(hora, grupo)
  }
  return grupos
}

export function TimeSlotPicker({ horarios, value, onChange, disabled }: Props) {
  const grupos = agruparPorHora(horarios)

  return (
    <div className="space-y-4">
      {[...grupos.entries()].map(([hora, itens]) => (
        <div key={hora}>
          <p className="mb-1.5 text-xs font-medium text-slate-500">{hora}h</p>
          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 md:grid-cols-8">
            {itens.map((item) => {
              const selecionado = item.horario === value
              return (
                <button
                  key={item.horario}
                  type="button"
                  disabled={disabled || !item.disponivel}
                  onClick={() => onChange(item.horario)}
                  className={`rounded-md px-1 py-1.5 text-sm font-medium transition-colors ${
                    selecionado
                      ? 'bg-red-600 text-white'
                      : item.disponivel
                        ? 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-red-50 hover:ring-red-300'
                        : 'cursor-not-allowed bg-slate-100 text-slate-300 line-through'
                  }`}
                >
                  {item.horario}
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
