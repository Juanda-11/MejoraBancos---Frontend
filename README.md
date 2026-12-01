# MejoraBancos - Frontend

App en React Native (Expo) para ver en un solo lugar los saldos, movimientos y presupuestos de varios bancos.

## Ver la interfaz en el navegador

Primero inicia el backend. Luego:

```bash
npm install
npm run web
```

La web sirve solo para desarrollo: no captura notificaciones.

## En un celular

1. Copia `.env.example` a `.env` y pon en `EXPO_PUBLIC_API_URL` la dirección del backend.
2. La captura de notificaciones usa código nativo, así que **no funciona en Expo Go**:
   - Android: `npx expo run:android` (requiere Android Studio), o una compilación de desarrollo con EAS (`npx eas-cli@latest build --profile development --platform android`).
   - iPhone: compilación con EAS o desde un Mac. La captura se configura con la app Atajos (iOS 27).

## Estructura

- `src/screens` pantallas
- `src/ui` colores, efecto de vidrio y componentes
- `modules/notification-capture` servicio de Android que lee las notificaciones de los bancos elegidos

## Estado

Sin probar en celulares. Pendiente:

- Confirmar los identificadores de las apps bancarias (`src/ui/theme.ts` y el backend).
- Probar la captura en Android y la automatización de Atajos en iPhone.
- Desenfoque real en Android (hoy es una capa semitransparente).
- Avisos de presupuesto en el celular.
- Política de privacidad y requisitos de las tiendas antes de publicar.

## Publicar la versión web en Vercel

Vercel detecta `vercel.json`. En el proyecto define la variable `EXPO_PUBLIC_API_URL` con la dirección pública del backend **antes** de compilar (se incluye en la compilación). Luego agrega el dominio de la web en `CORS_ORIGINS` del backend. La versión web no captura notificaciones.
