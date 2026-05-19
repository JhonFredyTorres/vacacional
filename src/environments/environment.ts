/**
 * Configuración para entorno de desarrollo.
 *
 * IMPORTANTE: Reemplazar 'aqui apikey' por la clave obtenida en
 * https://opentripmap.io/product 
 */
export const environment = {
  production: false,
  openTripMap: {
    baseUrl: 'https://api.opentripmap.com/0.1',
    apiKey: 'aqui apikey',
    lang: 'es'
  }
};
