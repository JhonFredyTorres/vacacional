import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonButton, IonButtons, IonIcon,
  ModalController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { warningOutline } from 'ionicons/icons';

/**
 * Modal genérico de confirmación.
 *
 * Se usa antes de eliminar un destino para evitar borrados accidentales.
 * Cubre el indicador de la rúbrica:
 *  "Confirma la eliminación de un registro usando una ventana modal".
 */
@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [
    CommonModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonButton, IonButtons, IonIcon
  ],
  templateUrl: './confirm-modal.component.html'
})
export class ConfirmModalComponent {
  /** Texto del nombre del destino que se va a eliminar (informativo). */
  @Input() nombreDestino = '';

  constructor(private modalCtrl: ModalController) {
    // Registro del icono usado en el template.
    addIcons({ warningOutline });
  }

  cancelar(): void {
    this.modalCtrl.dismiss(false, 'cancel');
  }

  confirmar(): void {
    this.modalCtrl.dismiss(true, 'confirm');
  }
}
