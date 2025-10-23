
export function distancia(km?: number | null): string {
  if (km == null || isNaN(km)) return '';

  if (km < 1) {
    // arredonda para o múltiplo de 10 metros mais próximo
    const metros10 = Math.round((km * 1000) / 10) * 10;
    const metros = Math.max(1, metros10); // evita "0 metros" em valores muito pequenos
    return `${metros} m`;
  }

  const inteiroKm = Math.round(km); // segue o padrão pedido: 1km, 100km (sem decimais)
  return `${inteiroKm} km`;
}