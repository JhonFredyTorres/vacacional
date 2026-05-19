import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonSearchbar, IonList, IonItem, IonLabel,
  IonThumbnail, IonButton, IonIcon, IonNote,
  IonListHeader, ModalController, ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  airplaneOutline, cameraOutline, trashOutline, addCircleOutline
} from 'ionicons/icons';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

import { Destino, DestinoSugerido } from '../../models/destino.model';
import { DestinosService } from '../../services/destinos.service';
import { OpenTripMapService } from '../../services/opentripmap.service';
import { PrecioModalComponent } from '../../components/precio-modal/precio-modal.component';
import { ConfirmModalComponent } from '../../components/confirm-modal/confirm-modal.component';

/**
 * Página principal de la aplicación.
 *
 * Funcionalidades:
 *  - Lista de destinos guardados (con foto, nombre, país, precio formateado).
 *  - Barra de búsqueda con debounce que consulta la API OpenTripMap.
 *  - Botón de avión: abre modal para registrar/cambiar el precio del vuelo.
 *  - Botón de cámara: toma una foto con la cámara del dispositivo y la asocia
 *    al destino.
 *  - Botón de tacho: elimina el destino previa confirmación con modal.
 */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonSearchbar, IonList, IonItem, IonLabel,
    IonThumbnail, IonButton, IonIcon, IonNote, IonListHeader
  ],
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss']
})
export class HomePage implements OnInit, OnDestroy {
  /** Lista de destinos del usuario. */
  destinos: Destino[] = [];

  /** Resultados de la búsqueda en OpenTripMap. */
  resultadosBusqueda: DestinoSugerido[] = [];

  /** Término actual del searchbar. */
  terminoBusqueda = '';

  /** Indicador visual durante las consultas a la API. */
  buscando = false;

  /**
   * Subject que recibe cada tecleo en el searchbar.
   * Aplicamos debounceTime(400ms) para no llamar a la API en cada letra
   * y distinctUntilChanged() para ignorar pulsaciones que no cambien el texto.
   */
  private busquedaSubject = new Subject<string>();
  private suscripciones = new Subscription();

  constructor(
    private destinosService: DestinosService,
    private openTripMap: OpenTripMapService,
    private modalCtrl: ModalController,
    private toastCtrl: ToastController
  ) {
    addIcons({ airplaneOutline, cameraOutline, trashOutline, addCircleOutline });
  }

  ngOnInit(): void {
    // Mantenemos la lista de destinos siempre sincronizada con el servicio.
    this.suscripciones.add(
      this.destinosService.destinos$.subscribe(lista => {
        this.destinos = lista;
      })
    );

    // Pipeline reactivo de la búsqueda con debounce.
    this.suscripciones.add(
      this.busquedaSubject
        .pipe(
          debounceTime(400),
          distinctUntilChanged()
        )
        .subscribe(termino => this.ejecutarBusqueda(termino))
    );
  }

  ngOnDestroy(): void {
    this.suscripciones.unsubscribe();
  }

  /** Se llama desde (ionInput) cada vez que el usuario teclea en la barra. */
  onBuscar(event: Event): void {
    const target = event.target as HTMLIonSearchbarElement;
    const valor = (target.value || '').trim();
    this.terminoBusqueda = valor;

    if (valor.length === 0) {
      this.resultadosBusqueda = [];
      return;
    }

    // Empuja el término al stream con debounce.
    this.busquedaSubject.next(valor);
  }

  /** Hace la llamada real al servicio (ya con debounce aplicado). */
  private async ejecutarBusqueda(termino: string): Promise<void> {
    this.buscando = true;
    this.resultadosBusqueda = await this.openTripMap.buscar(termino);
    this.buscando = false;
  }

  /**
   * Agrega a la lista del usuario un destino sugerido por la API.
   * Si el destino no trae imagen propia, se asigna un placeholder.
   */
  async agregarSugerido(sugerido: DestinoSugerido): Promise<void> {
    // Pedimos el detalle para enriquecer (imagen, país real, etc.).
    const detalle = await this.openTripMap.obtenerDetalle(sugerido.xid);

    const nuevo: Destino = {
      id: sugerido.xid,
      xid: sugerido.xid,
      nombre: sugerido.name,
      pais: sugerido.country || detalle?.address?.country || 'Desconocido',
      imagen:
        detalle?.preview?.source ||
        sugerido.preview?.source ||
        'https://via.placeholder.com/120?text=Sin+foto',
      precio: 0
    };

    await this.destinosService.agregar(nuevo);
    await this.mostrarToast(`Agregado: ${nuevo.nombre}`);
  }

  /**
   * Abre el modal para registrar / cambiar el precio del vuelo.
   * Cuando el modal se cierra con role='confirm' actualizamos el destino.
   */
  async abrirModalPrecio(destino: Destino): Promise<void> {
    const modal = await this.modalCtrl.create({
      component: PrecioModalComponent,
      componentProps: { precioActual: destino.precio }
    });

    await modal.present();

    const { data, role } = await modal.onWillDismiss();

    if (role === 'confirm' && typeof data === 'number') {
      await this.destinosService.actualizarPrecio(destino.id, data);
      await this.mostrarToast('Precio actualizado');
    }
  }

  /**
   * Abre la cámara del dispositivo y reemplaza la imagen del destino.
   *
   * Capacitor Camera devuelve la foto como Data URL en base64, que se puede
   * usar directamente como src de una imagen sin tener que guardar archivos.
   */
  async tomarFoto(destino: Destino): Promise<void> {
    try {
      const foto = await Camera.getPhoto({
        quality: 80,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera
      });

      if (foto.dataUrl) {
        await this.destinosService.actualizarImagen(destino.id, foto.dataUrl);
        await this.mostrarToast('Foto actualizada');
      }
    } catch (err) {
      // El usuario puede haber cancelado la cámara, no es un error grave.
      console.warn('Cámara cancelada o no disponible:', err);
    }
  }

  /**
   * Pide confirmación al usuario y, si acepta, elimina el destino.
   */
  async eliminar(destino: Destino): Promise<void> {
    const modal = await this.modalCtrl.create({
      component: ConfirmModalComponent,
      componentProps: { nombreDestino: destino.nombre }
    });

    await modal.present();
    const { data, role } = await modal.onWillDismiss();

    if (role === 'confirm' && data === true) {
      await this.destinosService.eliminar(destino.id);
      await this.mostrarToast('Destino eliminado');
    }
  }

  /** Notificación efímera en la parte inferior. */
  private async mostrarToast(mensaje: string): Promise<void> {
    const toast = await this.toastCtrl.create({
      message: mensaje,
      duration: 1500,
      position: 'bottom'
    });
    await toast.present();
  }
}
