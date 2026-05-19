import { Injectable } from '@angular/core';
import { CapacitorHttp, HttpResponse } from '@capacitor/core';
import { environment } from '../../environments/environment';
import { DestinoSugerido } from '../models/destino.model';

/**
 * Servicio que se comunica con la API REST de OpenTripMap.
 *
 * Decisión técnica: se usa Capacitor HTTP en lugar del HttpClient de Angular.
 * Capacitor HTTP hace las peticiones desde código nativo (cuando la app corre
 * en Android/iOS), lo que evita problemas de CORS y mejora el rendimiento.
 * En navegador funciona igual gracias al fallback web del plugin.
 *
 * Documentación de la API: https://opentripmap.io/docs
 */
@Injectable({ providedIn: 'root' })
export class OpenTripMapService {
  private readonly baseUrl = environment.openTripMap.baseUrl;
  private readonly apiKey = environment.openTripMap.apiKey;
  private readonly lang = environment.openTripMap.lang;

  /**
   * Busca lugares cuyo nombre coincida con el término escrito por el usuario.
   *
   * El endpoint /autosuggest requiere un punto geográfico de referencia (lat/lon)
   * y un radio. Para que la búsqueda sea prácticamente "mundial" se usa un radio
   * muy grande y un punto neutro. Esto cumple con el requisito del taller de
   * consumir el endpoint autosuggest.
   *
   * @param termino Texto escrito por el usuario en la barra de búsqueda.
   * @returns Lista de sugerencias compatibles con DestinoSugerido.
   */
  async buscar(termino: string): Promise<DestinoSugerido[]> {
    if (!termino || termino.trim().length < 2) {
      return [];
    }

    const url = `${this.baseUrl}/${this.lang}/places/autosuggest`;

    const params = {
      name: termino,
      radius: '20000000', // 20.000 km. Prácticamente cualquier parte del mundo.
      lon: '0',
      lat: '0',
      limit: '15',
      apikey: this.apiKey
    };

    try {
      const respuesta: HttpResponse = await CapacitorHttp.get({
        url,
        params,
        headers: { 'Accept': 'application/json' }
      });

      // OpenTripMap devuelve un array de objetos con name, country, preview, xid, etc.
      const datos = respuesta.data as DestinoSugerido[];
      // Filtramos los que no tienen nombre (ruido en la API).
      return (datos || []).filter(d => !!d.name && d.name.trim().length > 0);
    } catch (error) {
      console.error('Error consultando OpenTripMap /autosuggest:', error);
      return [];
    }
  }

  /**
   * Obtiene el detalle completo de un lugar a partir de su xid.
   * Se usa cuando el usuario decide agregar un destino a su lista
   * para enriquecer la información (imagen oficial, país real, etc.).
   *
   * @param xid Identificador único del lugar en OpenTripMap.
   */
  async obtenerDetalle(xid: string): Promise<any> {
    const url = `${this.baseUrl}/${this.lang}/places/xid/${xid}`;

    try {
      const respuesta: HttpResponse = await CapacitorHttp.get({
        url,
        params: { apikey: this.apiKey },
        headers: { 'Accept': 'application/json' }
      });
      return respuesta.data;
    } catch (error) {
      console.error('Error consultando OpenTripMap /xid:', error);
      return null;
    }
  }
}
