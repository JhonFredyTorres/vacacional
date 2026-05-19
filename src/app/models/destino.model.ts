/**
 * Representa un destino turístico guardado por el usuario.
 *
 * - id: identificador interno (puede ser el xid de OpenTripMap o uno generado localmente).
 * - nombre: nombre del lugar (ej. "Playa Gemelas").
 * - pais: país donde se encuentra (ej. "Costa Rica").
 * - imagen: data URL en base64 (cuando se reemplaza con la cámara) o ruta a un asset local.
 * - precio: valor del vuelo de ida y vuelta, almacenado como número.
 * - xid: ID externo de OpenTripMap, útil para volver a consultar el detalle si hace falta.
 */
export interface Destino {
  id: string;
  nombre: string;
  pais: string;
  imagen: string;
  precio: number;
  xid?: string;
}

/**
 * Resultado parcial que devuelve el endpoint /autosuggest de OpenTripMap.
 * Sólo extraemos los campos que vamos a mostrar.
 */
export interface DestinoSugerido {
  xid: string;
  name: string;
  country?: string;
  preview?: { source: string };
}
