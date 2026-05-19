import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { BehaviorSubject } from 'rxjs';
import { Destino } from '../models/destino.model';

/**
 * Servicio encargado de manejar la lista de destinos del usuario.
 *
 * Persistencia: se guardan en Capacitor Preferences (almacenamiento clave-valor del
 * dispositivo, equivalente a SharedPreferences en Android o UserDefaults en iOS).
 *
 * El estado en memoria se expone como BehaviorSubject para que la UI se actualice
 * automáticamente cuando agregamos, eliminamos o modificamos un destino.
 */
@Injectable({ providedIn: 'root' })
export class DestinosService {
  /** Clave única usada en Preferences. */
  private readonly STORAGE_KEY = 'destinos_vacacionales';

  /** Fuente de datos reactiva. Quien se suscriba recibirá la lista actualizada. */
  private destinosSubject = new BehaviorSubject<Destino[]>([]);
  destinos$ = this.destinosSubject.asObservable();

  constructor() {
    this.cargarDesdeStorage();
  }

  /**
   * Carga los destinos guardados al iniciar la app.
   * Si no hay nada guardado, precarga una lista de ejemplo
   * para que la pantalla no aparezca vacía.
   */
  private async cargarDesdeStorage(): Promise<void> {
    const { value } = await Preferences.get({ key: this.STORAGE_KEY });

    if (value) {
      this.destinosSubject.next(JSON.parse(value) as Destino[]);
    } else {
      // Datos semilla para que la app se vea con contenido desde el primer arranque.
      const iniciales: Destino[] = [
        {
          id: '1',
          nombre: 'Playa Gemelas',
          pais: 'Costa Rica',
          imagen: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400',
          precio: 400
        },
        {
          id: '2',
          nombre: 'Montaña de Comayagua National Park',
          pais: 'Honduras',
          imagen: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400',
          precio: 300
        },
        {
          id: '3',
          nombre: 'Pichilemu Historical Area',
          pais: 'Chile',
          imagen: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400',
          precio: 70
        }
      ];
      this.destinosSubject.next(iniciales);
      await this.guardarEnStorage(iniciales);
    }
  }

  /** Persiste la lista actual en el almacenamiento del dispositivo. */
  private async guardarEnStorage(destinos: Destino[]): Promise<void> {
    await Preferences.set({
      key: this.STORAGE_KEY,
      value: JSON.stringify(destinos)
    });
  }

  /** Devuelve una copia inmutable de la lista actual. */
  obtenerDestinos(): Destino[] {
    return [...this.destinosSubject.value];
  }

  /** Agrega un nuevo destino y persiste la lista. */
  async agregar(destino: Destino): Promise<void> {
    const actuales = this.obtenerDestinos();
    // Evitar duplicados por xid o por id.
    const yaExiste = actuales.some(
      d => d.id === destino.id || (destino.xid && d.xid === destino.xid)
    );
    if (yaExiste) {
      return;
    }
    const nuevos = [...actuales, destino];
    this.destinosSubject.next(nuevos);
    await this.guardarEnStorage(nuevos);
  }

  /** Elimina un destino por su id. */
  async eliminar(id: string): Promise<void> {
    const filtrados = this.obtenerDestinos().filter(d => d.id !== id);
    this.destinosSubject.next(filtrados);
    await this.guardarEnStorage(filtrados);
  }

  /** Actualiza el precio del vuelo de un destino. */
  async actualizarPrecio(id: string, nuevoPrecio: number): Promise<void> {
    const actualizados = this.obtenerDestinos().map(d =>
      d.id === id ? { ...d, precio: nuevoPrecio } : d
    );
    this.destinosSubject.next(actualizados);
    await this.guardarEnStorage(actualizados);
  }

  /** Reemplaza la imagen de un destino (típicamente con la foto de la cámara). */
  async actualizarImagen(id: string, nuevaImagen: string): Promise<void> {
    const actualizados = this.obtenerDestinos().map(d =>
      d.id === id ? { ...d, imagen: nuevaImagen } : d
    );
    this.destinosSubject.next(actualizados);
    await this.guardarEnStorage(actualizados);
  }
}
