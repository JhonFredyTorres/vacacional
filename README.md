# Destinos Vacacionales — Taller Semana 6

Aplicación Ionic + Angular standalone que cubre los contenidos de la **Unidad 3** de
Programación Híbrida (EU-PRH0523): ventanas modales, pipes, Capacitor HTTP, barra
de búsqueda y cámara.

---

## 1. Requisitos previos

Instala (si no los tienes ya) las siguientes herramientas:

- **Node.js 18 o superior** → https://nodejs.org
- **Ionic CLI** → `npm install -g @ionic/cli`
- **Android Studio** (solo para la entrega Android, Actividad 3) → https://developer.android.com/studio
- **JDK 17** (lo trae Android Studio).

Verifica que todo funciona:

```bash
node -v
npm -v
ionic --version
```

---

## 2. Cómo levantar el proyecto desde cero

Este ZIP **no incluye `node_modules`** (la rúbrica lo exige explícitamente).
Hay que instalar las dependencias la primera vez:

```bash
# 1. Entra a la carpeta
cd destinos-vacacionales

# 2. Instala las dependencias (puede tardar 2-3 minutos la primera vez)
npm install

# 3. Arranca el servidor de desarrollo en el navegador
ionic serve
```

Se abrirá automáticamente `http://localhost:8100/`.

---

## 3. Configurar la API Key de OpenTripMap

1. Regístrate gratis en https://opentripmap.io/product
2. Confirma tu correo y copia tu API Key del panel.
3. Abre `src/environments/environment.ts` y reemplaza `aqui apikey` por la
   clave real:

```ts
export const environment = {
  production: false,
  openTripMap: {
    baseUrl: 'https://api.opentripmap.com/0.1',
    apiKey: '5ae2e3f221c38a28845f05b6ea1b2c3d4...', // ← aquí tu clave
    lang: 'es'
  }
};
```

4. Haz lo mismo en `src/environments/environment.prod.ts`.

> **Nota**: si la búsqueda no devuelve resultados es casi seguro un problema de
> la API Key. Revísalo en la consola del navegador (F12).

---

## 4. Estructura del proyecto

```
src/
├── app/
│   ├── app.component.ts          ← componente raíz (solo router-outlet)
│   ├── app.routes.ts             ← rutas (home)
│   ├── models/
│   │   └── destino.model.ts      ← interfaces Destino y DestinoSugerido
│   ├── services/
│   │   ├── destinos.service.ts   ← persistencia con Capacitor Preferences
│   │   └── opentripmap.service.ts← consume API con Capacitor HTTP
│   ├── pages/
│   │   └── home/                 ← pantalla principal
│   │       ├── home.page.ts
│   │       ├── home.page.html
│   │       └── home.page.scss
│   └── components/
│       ├── precio-modal/         ← ventana modal: precio del vuelo
│       └── confirm-modal/        ← ventana modal: confirmar borrado
├── environments/
│   ├── environment.ts            ← API Key (dev)
│   └── environment.prod.ts       ← API Key (prod)
├── theme/variables.scss          ← colores de la app
├── global.scss                   ← estilos globales
├── index.html
└── main.ts                       ← arranque de Angular
```

---

## 5. Probar en Android (Actividad 3)

```bash
# Construye la versión web optimizada
ionic build

# Agrega el proyecto Android (sólo la primera vez)
ionic cap add android

# Copia los archivos web al proyecto nativo
ionic cap sync android

# Abre Android Studio
ionic cap open android
```

Dentro de Android Studio:

1. Espera a que termine la sincronización de Gradle.
2. Conecta un dispositivo físico (con depuración USB activada) o usa el emulador.
3. Pulsa el botón ▶ "Run" para instalar y ejecutar la app.

### Permisos de cámara

El plugin de cámara los registra automáticamente cuando se hace `cap sync`.
Si por alguna razón no se ven, abre `android/app/src/main/AndroidManifest.xml`
y verifica que estén:

```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-feature android:name="android.hardware.camera" android:required="false" />
```

### Generar el AAB firmado

1. En Android Studio: **Build → Generate Signed Bundle / APK**.
2. Elige **Android App Bundle (.aab)**.
3. Crea un keystore nuevo (guárdalo bien, lo necesitarás para futuras versiones).
4. Selecciona la variante **release** y termina el wizard.
5. El archivo final aparecerá en `android/app/release/app-release.aab`.

---

## 6. Mapa funcional ↔ rúbrica

| Punto de la rúbrica | Dónde está implementado |
| --- | --- |
| Instala el plugin de cámara | `package.json` → `@capacitor/camera` |
| Captura una fotografía | `home.page.ts` → método `tomarFoto()` |
| Muestra la fotografía capturada | `home.page.html` → `<img [src]="d.imagen">` |
| Pipe para el valor del vuelo | `home.page.html` → `{{ d.precio \| currency }}` |
| Modal para recuperar valor del vuelo | `precio-modal.component.ts` |
| Confirmar eliminación con modal | `confirm-modal.component.ts` |
| `ion-searchbar` | `home.page.html` |
| Debounce en la búsqueda | `home.page.ts` → `debounceTime(400)` |
| Endpoint `/places/autosuggest` | `opentripmap.service.ts` → `buscar()` |
| Endpoint `/places/xid/{xid}` | `opentripmap.service.ts` → `obtenerDetalle()` |
| Botón "+" para agregar a deseados | `home.page.html` + `agregarSugerido()` |
| Capacitor HTTP | `opentripmap.service.ts` (`CapacitorHttp.get`) |

---

## 7. Cosas útiles para entender el código

- **Standalone components**: la sintaxis moderna de Angular (sin `NgModule`).
  Cada componente declara sus propias dependencias en el array `imports: []`.

- **Capacitor Preferences**: equivalente a `SharedPreferences` de Android.
  Almacenamiento clave-valor que sobrevive a reinicios de la app.

- **`debounceTime` y `distinctUntilChanged`**: operadores de RxJS. Hacen que la
  llamada HTTP se ejecute solo 400 ms después del último tecleo y nunca con el
  mismo valor seguido. Es lo que pide la rúbrica con "evitar llamadas innecesarias".

- **BehaviorSubject**: tipo de observable de RxJS que recuerda el último valor
  emitido. Usado en `DestinosService` para que cualquier componente que se
  suscriba reciba la lista actualizada automáticamente.
