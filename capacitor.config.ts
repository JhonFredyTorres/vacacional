import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.jhontorres.destinos',
  appName: 'Destinos Vacacionales',
  webDir: 'www',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    CapacitorHttp: {
      // Habilita Capacitor HTTP nativo (evita problemas de CORS al consumir OpenTripMap).
      enabled: true
    }
  }
};

export default config;
