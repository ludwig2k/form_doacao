export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '')
}

export function formatCpf(value: string): string {
  const digits = onlyDigits(value).slice(0, 11)
  const parts = [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 9)].filter(Boolean)
  let formatted = parts.join('.')
  if (digits.length > 9) formatted += `-${digits.slice(9, 11)}`
  return formatted
}

export function isValidCpf(value: string): boolean {
  const digits = onlyDigits(value)
  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) return false

  for (const checkIndex of [9, 10]) {
    let total = 0
    for (let i = 0; i < checkIndex; i++) {
      total += Number(digits[i]) * (checkIndex + 1 - i)
    }
    const expectedDigit = ((total * 10) % 11) % 10
    if (expectedDigit !== Number(digits[checkIndex])) return false
  }

  return true
}

export function formatTelefone(value: string): string {
  const digits = onlyDigits(value).slice(0, 11)
  if (digits.length <= 10) {
    return digits
      .replace(/^(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4})(\d{1,4})$/, '$1-$2')
  }
  return digits
    .replace(/^(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d{1,4})$/, '$1-$2')
}
