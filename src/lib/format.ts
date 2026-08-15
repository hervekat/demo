export function formatFCFA(montant: number): string {
  const arrondi = Math.round(montant)
  return `${arrondi.toLocaleString('fr-FR')} FCFA`
}

export function formatLitres(v: number): string {
  const arrondi = Math.round(v * 100) / 100
  return `${arrondi.toLocaleString('fr-FR')} L`
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export function formatDateHeure(iso: string): string {
  return new Date(iso).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function todayInputValue(): string {
  const d = new Date()
  const tz = d.getTimezoneOffset() * 60000
  return new Date(d.getTime() - tz).toISOString().slice(0, 10)
}
