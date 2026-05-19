import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonItem, IonLabel, IonInput, IonButton, IonButtons,
  ModalController
} from '@ionic/angular/standalone';

/**
 * Ventana modal que permite ingresar (o modificar) el costo del vuelo ida y vuelta.
 *
 * Se abre desde la página principal cuando el usuario pulsa el botón con
 * el icono de avión. Al confirmar, devuelve el nuevo precio al componente padre
 * a través del método ModalController.dismiss().
 *
 * Cubre el indicador de la rúbrica:
 *  "Utiliza una ventana modal para recuperar el valor del viaje de ida y vuelta".
 */
@Component({
  selector: 'app-precio-modal',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonItem, IonLabel, IonInput, IonButton, IonButtons
  ],
  templateUrl: './precio-modal.component.html'
})
export class PrecioModalComponent implements OnInit {
  /** Precio que llega desde el componente padre (precio actual del destino). */
  @Input() precioActual = 0;

  /** Valor enlazado al input mediante [(ngModel)]. */
  nuevoPrecio = 0;

  constructor(private modalCtrl: ModalController) {}

  ngOnInit(): void {
    this.nuevoPrecio = this.precioActual;
  }

  /** Cierra el modal sin devolver datos. */
  cancelar(): void {
    this.modalCtrl.dismiss(null, 'cancel');
  }

  /**
   * Cierra el modal devolviendo el precio capturado.
   * El parámetro 'confirm' permite al padre saber que la acción fue exitosa
   * mediante role === 'confirm' al recibir el resultado.
   */
  confirmar(): void {
    if (this.nuevoPrecio === null || this.nuevoPrecio < 0) {
      this.nuevoPrecio = 0;
    }
    this.modalCtrl.dismiss(this.nuevoPrecio, 'confirm');
  }
}
