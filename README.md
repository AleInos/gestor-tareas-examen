Gestor de Tareas - Aplicación Móvil en React Native

Opción: Gestor de Tareas (Task Manager) con autenticación local, persistencia y recordatorios programados.
Cómo ejecutar la app
Clonar el repositorio:
git clone https://github.com/AleInos/gestor-tareas-examen.git
cd gestor-tareas-examen


Instalar las dependencias:
npm install

Iniciar el servidor de desarrollo:
npx expo start

(O usar npx expo start --tunnel para conexiones en redes distintas).
Ejecutar en dispositivo móvil:
Abrir la aplicación Expo Go (iOS / Android) y escanear el código QR provisto en la terminal.
Ejecutar la suite de pruebas unitarias:
npm test

 Funcionalidades Implementadas
Navegación: Configuración de Stack Navigation (@react-navigation/native-stack) con pantallas de Login, Registro, Listado de Tareas (Home) y Creación de Tareas.
Autenticación y Persistencia Local: Almacenamiento local mediante @react-native-async-storage/async-storage para persistir credenciales de usuario y el listado de tareas pendientes.
Gestión de Tareas: Alta, renderizado reactivo y eliminación de tareas.
Componentes Reutilizables: Componente modular CustomButton utilizado de forma uniforme en los formularios de la app.
Notificaciones Locales: Disparo de notificación local (expo-notifications) programada a los 5 segundos al crear una nueva tarea.

Testing Unitario: Suite con 3 pruebas implementadas bajo Jest:
Test de renderizado del componente reutilizable (CustomButton).
Test de interacción de usuario (evento onPress).
Test de lógica de negocio (función de validación validateTaskTitle).

🎥 Enlace Video DEMO
YouTube: https://www.youtube.com/shorts/GQwgEH9SppE

<img width="621" height="257" alt="image" src="https://github.com/user-attachments/assets/a7b154af-6a7f-4782-bc6d-64087e8365da" />



##  Actualización - Funcionalidades Agregadas (Parcial 2)

En esta etapa se amplió la aplicación de gestión de tareas incorporando manejo de estado global, persistencia local avanzada e integración completa con las APIs nativas del dispositivo mediante **Expo SDK**:

###  Nuevas Funcionalidades
* **Gestión de Estado Global y Persistencia (`Zustand` + `AsyncStorage`):** Implementación de `useTaskStore` para centralizar la carga, creación, actualización y eliminación de tareas de forma reactiva y persistente.
* **Selector de Hora Exacta (`@react-native-picker/picker`):** Interfaz modal con doble rueda giratoria (horas `00–23` y minutos `00–59`) para programar el horario exacto de cada tarea.
* **Integración con Calendario Nativo (`expo-calendar`):** Agendamiento automático de eventos en el calendario del dispositivo con título, notas, ubicación y horario asignado.
* **Notificaciones Locales Programadas (`expo-notifications`):** Disparo de alertas y recordatorios locales sincronizados con la fecha y hora exacta configurada en cada tarea.
* **Cámara y Galería (`expo-image-picker`):** Posibilidad de capturar fotografías en el momento o seleccionar imágenes de la galería del dispositivo y adjuntarles notas descriptivas.
* **Geolocalización (`expo-location`):** Obtención de coordenadas GPS y geocodificación inversa para asociar la dirección actual a la tarea.
* **Asignación de Contactos (`expo-contacts`):** Acceso a la agenda del teléfono mediante un selector modal para asignar un responsable a cada tarea.

### Tecnologías y Librerías Utilizadas
* **React Native** & **Expo**
* **React Navigation** (`@react-navigation/native`, `@react-navigation/native-stack`)
* **Zustand** & **AsyncStorage**
* **Expo APIs:** `expo-notifications`, `expo-image-picker`, `expo-location`, `expo-contacts`, `expo-calendar`
* **UI Components:** `@react-native-picker/picker`


Enlace demo youtube: https://youtube.com/shorts/HwjMewTRAYk

### Ejecución del Proyecto
1. Instalar dependencias:
   ```bash
   npm install

TEST

<img width="619" height="256" alt="image" src="https://github.com/user-attachments/assets/e0a03dea-5dd1-45a1-90ad-459a481fa6f9" />




