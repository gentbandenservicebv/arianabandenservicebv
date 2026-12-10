export function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isClosedWeekday(
  isoDate: string,
  closedWeekdays: number[] = [0]
): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return false;
  const d = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    12,
    0,
    0
  );
  return closedWeekdays.includes(d.getDay());
}

/**
 * Computes the earliest workshop appointment date:
 * - In stock in workshop (true): tomorrow (skipping closed weekdays such as Sunday).
 * - On supplier order (false): `supplierLeadDays` working days lead time (Mon-Fri),
 *   then advancing past any closed weekday.
 */
export function getEarliestAppointmentDate(
  inStockWorkshop: boolean,
  baseDate: Date,
  supplierLeadDays = 3,
  closedWeekdays: number[] = [0]
): string {
  const d = new Date(baseDate.getTime());
  const closedSet = new Set(closedWeekdays.length < 7 ? closedWeekdays : [0]);

  if (inStockWorkshop) {
    d.setDate(d.getDate() + 1);
    while (closedSet.has(d.getDay())) {
      d.setDate(d.getDate() + 1);
    }
    return formatIsoDate(d);
  }

  const targetLeadDays = Math.max(1, Math.round(supplierLeadDays));
  let addedWorkingDays = 0;
  while (addedWorkingDays < targetLeadDays) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day !== 0 && day !== 6) {
      addedWorkingDays += 1;
    }
  }
  while (closedSet.has(d.getDay())) {
    d.setDate(d.getDate() + 1);
  }
  return formatIsoDate(d);
}
