import type { Seat } from '~/api/types'

/** `Row A, seat 1` */
export function describeSeat({ row, number }: Seat): string {
  return `Row ${row}, seat ${number}`
}
