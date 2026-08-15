import { startOfDay, startOfWeek, startOfMonth, eachDayOfInterval } from 'date-fns'

export type Periode = 'jour' | 'semaine' | 'mois' | 'tout'

export function getPlage(periode: Periode, ref: Date = new Date()): { debut: Date; fin: Date } {
  const fin = ref
  if (periode === 'jour') return { debut: startOfDay(ref), fin }
  if (periode === 'semaine') return { debut: startOfWeek(ref, { weekStartsOn: 1 }), fin }
  if (periode === 'mois') return { debut: startOfMonth(ref), fin }
  return { debut: new Date(2000, 0, 1), fin }
}

export function dansPlage(dateIso: string, plage: { debut: Date; fin: Date }): boolean {
  const d = new Date(dateIso)
  return d >= plage.debut && d <= plage.fin
}

export function joursDeLaPlage(plage: { debut: Date; fin: Date }): Date[] {
  const debut = plage.debut > plage.fin ? plage.fin : plage.debut
  return eachDayOfInterval({ start: debut, end: plage.fin })
}
