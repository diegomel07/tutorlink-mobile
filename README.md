# TutorLink — Mobile (Expo + React Native)

**Estado:** igual que el original — MVP de **Estudiante** completo (auth,
buscar tutores, reservar, mis reservas).

## Cómo Ejecutar

   ```bash
   cd tutorlink-mobile
   npm install
   cp .env.example .env   # ajusta EXPO_PUBLIC_API_URL (ver nota abajo)
   npx expo start
   ```
   Escanea el QR con la app **Expo Go** (Android/iOS), o presiona `i` / `a`
   en la terminal para abrir un simulador/emulador si los tienes instalados.

### Importante: `EXPO_PUBLIC_API_URL` según dónde corras la app

A diferencia de un navegador, `localhost` en un emulador/dispositivo NO
apunta a tu computador:

| Dónde corres la app          | URL a usar                          |
|-------------------------------|--------------------------------------|
| Web (`npx expo start --web`)  | `http://localhost:8000`             |
| Emulador Android               | `http://10.0.2.2:8000`              |
| Simulador iOS                  | `http://localhost:8000`             |
| Dispositivo físico (Expo Go)   | `http://<IP-LOCAL>:8000` (ej. `http://192.168.1.20:8000`), y el celular debe estar en la misma red Wi-Fi |

Expo solo expone al bundle las variables de entorno que empiezan con
`EXPO_PUBLIC_`, por eso `VITE_API_URL` se renombró a `EXPO_PUBLIC_API_URL`.

## Estructura

```
app/                       # Rutas (expo-router, file-based)
  _layout.jsx              # Providers + carga de fuentes + Stack
  index.jsx                # Redirección según sesión (equivalente a Home)
  login.jsx / register.jsx
  student.jsx               # Protegido, rol STUDENT
  tutor.jsx / admin.jsx     # Protegidos, muestran ComingSoon
  +not-found.jsx            # Catch-all -> redirige a "/"
src/
  api/client.js             # Cliente fetch hacia main.py (igual que la web)
  context/AuthContext.jsx   # Auth con AsyncStorage
  context/ToastContext.jsx  # Toast con Animated
  components/               # Layout, TutorCard, BookingModal, ProtectedRoute
  pages/
    LoginPage.jsx / RegisterPage.jsx
    StudentDashboard.jsx (tabs internas: Buscar / Mis reservas)
    student/TutorSearch.jsx / MyBookings.jsx
    ComingSoon.jsx
  theme/tokens.js           # Colores, radios, fuentes (calcado de index.css)
  utils/schedule.js         # day_of_week + hora -> slots reservables
```
