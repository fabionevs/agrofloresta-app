import { DateTime } from 'luxon';

export function tempoDecorrido(dataISO: string): string {
  const agora = DateTime.now();
  const data = DateTime.fromISO(dataISO);
  const diff = agora.diff(data, ['years', 'months', 'days', 'hours', 'minutes']).toObject();

  if ((diff.years ?? 0) >= 1) {
    const anos = Math.floor(diff.years!);
    return `${anos} ano${anos > 1 ? 's' : ''} atrás`;
  }

  if ((diff.months ?? 0) >= 1) {
    const meses = Math.floor(diff.months!);
    return `${meses} mês${meses > 1 ? 'es' : ''} atrás`;
  }

  if ((diff.days ?? 0) >= 1) {
    const dias = Math.floor(diff.days!);
    return `${dias} dia${dias > 1 ? 's' : ''} atrás`;
  }

  if ((diff.hours ?? 0) >= 1) {
    const horas = Math.floor(diff.hours!);
    return `${horas} hora${horas > 1 ? 's' : ''} atrás`;
  }

  const minutos = Math.max(1, Math.floor(diff.minutes ?? 0));
  return `${minutos} minuto${minutos > 1 ? 's' : ''} atrás`;
}