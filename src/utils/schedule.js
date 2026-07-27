// El backend define disponibilidad recurrente por día de la semana (models.DayOfWeek)
// + hora de inicio/fin. Para poder reservar necesitamos convertir eso en fechas
// concretas de las próximas 2 semanas.

export const DAY_ORDER = [
  'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY',
];

export const DAY_LABEL_ES = {
  MONDAY: 'Lun', TUESDAY: 'Mar', WEDNESDAY: 'Mié', THURSDAY: 'Jue',
  FRIDAY: 'Vie', SATURDAY: 'Sáb', SUNDAY: 'Dom',
};

export const DAY_LABEL_ES_LONG = {
  MONDAY: 'Lunes', TUESDAY: 'Martes', WEDNESDAY: 'Miércoles', THURSDAY: 'Jueves',
  FRIDAY: 'Viernes', SATURDAY: 'Sábado', SUNDAY: 'Domingo',
};

// JS Date#getDay(): domingo=0 ... sábado=6
const JS_DAY_TO_ENUM = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

function nextDateForWeekday(dayEnum, weeksAhead = 0) {
  const targetIdx = JS_DAY_TO_ENUM.indexOf(dayEnum);
  const now = new Date();
  const todayIdx = now.getDay();
  let diff = (targetIdx - todayIdx + 7) % 7;
  if (diff === 0 && weeksAhead === 0) diff = 0; // hoy mismo cuenta si aún no pasó la hora
  diff += weeksAhead * 7;
  const result = new Date(now);
  result.setHours(0, 0, 0, 0);
  result.setDate(result.getDate() + diff);
  return result;
}

function combineDateAndTime(date, timeStr) {
  // timeStr viene como "HH:MM:SS" desde el schema Pydantic `time`
  const [h, m] = timeStr.split(':').map(Number);
  const combined = new Date(date);
  combined.setHours(h, m, 0, 0);
  return combined;
}

function formatSlotLabel(date) {
  const dayLabel = DAY_LABEL_ES[JS_DAY_TO_ENUM[date.getDay()]];
  const dayNum = date.getDate();
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'pm' : 'am';
  hours = hours % 12 || 12;
  const minStr = minutes === 0 ? '' : `:${String(minutes).padStart(2, '0')}`;
  return `${dayLabel} ${dayNum} · ${hours}${minStr}${ampm}`;
}

/**
 * Convierte una lista de disponibilidad (Availability[]) en slots reservables
 * concretos para las próximas 2 semanas, excluyendo los que ya pasaron.
 */
export function buildBookableSlots(availabilities) {
  const now = new Date();
  const slots = [];

  for (const avail of availabilities) {
    if (!avail.is_available || !avail.day_of_week) continue;
    for (const weeksAhead of [0, 1]) {
      const dayDate = nextDateForWeekday(avail.day_of_week, weeksAhead);
      const start = combineDateAndTime(dayDate, avail.start_time);
      const end = combineDateAndTime(dayDate, avail.end_time);
      if (start <= now) continue;
      slots.push({
        id: `${avail.id}-${weeksAhead}`,
        label: formatSlotLabel(start),
        start,
        end,
      });
    }
  }

  slots.sort((a, b) => a.start - b.start);
  return slots.slice(0, 9);
}

export function formatBookingDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatBookingDateTime(isoString) {
  const date = new Date(isoString);
  const dateLabel = date.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
  const timeLabel = date.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });
  return `${dateLabel} · ${timeLabel}`;
}
