# Ritmo — entrenamiento personal

PWA personal para organizar una rutina, registrar entrenamientos y consultar material educativo sobre alimentación. La app guarda una copia local para usarla sin conexión y puede sincronizarla entre dispositivos con Firebase Authentication y Cloud Firestore.

La app empieza sin rutinas ni registros de ejemplo. Creá tus propias rutinas y agregá los ejercicios que quieras.

En el primer inicio aparece un perfil de bienvenida con nombre, nombre del zorrito y datos opcionales para definir un punto de partida. El nombre personaliza el saludo; el nombre del zorro aparece en Inicio; altura queda en Perfil; y el peso inicial, si lo anotás, se guarda como medición del día. La frecuencia semanal se muestra como referencia en el planificador. Edad, actividad, prioridad y sueño habitual se guardan como preferencias, sin generar diagnósticos, dietas ni rutinas automáticas. Podés completar el perfil más tarde, editarlo o borrar los datos desde Perfil. La información permanece local y se sincroniza con Firebase solo al conectar una cuenta.

En **Alimentación** podés guardar ingredientes con tamaño/precio de envase y crear preparaciones con su rendimiento. Al asignarlas a comidas del calendario, se calcula por mes la cantidad necesaria, los envases completos y un presupuesto estimado en ARS. Los precios son referencias ingresadas por vos; actualizalos cuando cambien. Preparaciones, ingredientes y planes se guardan localmente y también se sincronizan con Firebase al iniciar sesión.

En **Inicio** podés anotar el agua que ya tomaste y ver el total del día en botellas visuales. Si cargás una referencia personal indicada para agua, una botella la representa y aparecen iconos adicionales al superarla; sin referencia, cada icono equivale a la capacidad elegida (500 ml por defecto). La app no establece una recomendación ni manda recordatorios para beber. Los registros se guardan localmente y se sincronizan con Firebase al iniciar sesión.

En **Inicio** también podés anotar la duración de sueño estimada que informa Samsung Health y, opcionalmente, las horas de acostarte y despertarte. El tiempo en cama se muestra por separado; la PWA no se conecta directamente con Samsung Health. Los registros se guardan localmente y se sincronizan con Firebase al iniciar sesión.

El zorro D1 usa las ilustraciones y animaciones originales del prototipo FoxLab compartido. En **Inicio**, el banner de bienvenida queda separado de la escena inferior, que resume el registro más reciente o una actividad en curso; al registrar series, agua, sueño, comidas o recorridos, el estado acompaña ese contexto. Si iniciás una rutina o salida GPS, se abre un escenario inmersivo a pantalla completa con los datos y controles superpuestos; el fondo responde al horario, al entorno elegido y al pronóstico consultado. El trote y la caminata muestran ritmo; el ciclismo, velocidad máxima y objetivo si elegiste una ruta. La escena no cambia de tamaño en cada actualización del cronómetro. Si el sueño de hoy se registra por debajo de 6 horas, su expresión se ve cansada; es solo un detalle visual, no una evaluación de salud. En **Perfil** podés elegir el entorno ilustrado; esa preferencia no usa ni guarda tu ubicación. El clima solo se consulta cuando lo pedís: sin una consulta actual o cuando no hay conexión, no se muestran temperatura ni condiciones como si fueran actuales.

En **Rutina**, **Salir a entrenar** te pide elegir trote, caminata o ciclismo y permite seleccionar una ruta planificada guardada o salir sin plan. Sus mapas usan el estilo vectorial FoxLab, con datos de OpenStreetMap servidos por OpenFreeMap; permiten previsualizar rutas guardadas y mostrar el recorrido GPS real, con el plan punteado como referencia. El mapa base requiere conexión y no está disponible offline. Debajo de la salida podés guardar varias rutinas, ponerles nombre y elegir cuál editar. Cada ejercicio puede tener una descripción opcional que aparece en el escenario inmersivo durante la actividad. Cada rutina tiene su propio número de series, duración u objetivo por serie, descansos entre series y entre ejercicios, y modo de ejecución por serie o por ejercicio. Al iniciar una rutina, **Inicio** muestra primero el botón **Iniciar**; al tocarlo hay 10 segundos de preparación y luego comienza la secuencia con el silbato. Mientras la rutina está activa o lista para guardar, **Inicio** abre el escenario FoxLab a pantalla completa, con la animación como fondo y los controles integrados; no queda una tarjeta ni contenido secundario debajo cortando la escena. La preparación muestra `state-warmup` o `cycling_ready`; durante la actividad se usa `state-running`, `state-walking`, `state-cycling` o `state-workout_active` según el ejercicio. En pausa y descanso se muestra `cycling_pause` para ciclismo o `state-workout_rest` para lo demás; al terminar, `cycling_done` para ciclismo o `streak` para el resto. Las salidas GPS usan fondo exterior y las rutinas el entorno que corresponda a la actividad, con clima y horario incluidos. Los controles de rutina permanecen visibles y muestran un candado cuando no están disponibles en esa fase. Al terminar cada serie, se registra el resultado logrado y se puede elegir una de cuatro tarjetas de esfuerzo percibido (RPE). En modo por serie, cada serie tiene su descanso configurado; el último descanso de cada ejercicio usa únicamente el descanso entre ejercicios. En modo por ejercicio, las series se encadenan sin descanso y luego se aplica el descanso entre ejercicios. Las series en segundos o minutos se cronometran y terminan automáticamente; las demás se completan manualmente. Se puede pausar, reanudar, saltar o extender un descanso, o saltar el ejercicio. Durante una serie suena un pitido; durante el descanso suenan dos. Al finalizar, **Inicio** ofrece **Guardar entrenamiento**; el entrenamiento se conserva al completar el guardado. La rutina y los resultados se guardan localmente y también se sincronizan con Firebase al iniciar sesión. La planificación de rutas está en un desplegable separado, cerrado por defecto, con su propio mapa vectorial para elegir puntos y revisar trazados. Cada ruta planificada puede limitarse a su actividad (caminata y trote son compatibles) o marcarse como disponible para cualquier actividad. Si no querés usar GPS, podés cargar una distancia manual, que no guarda un recorrido en el mapa. Para una salida GPS, **Iniciar salida GPS** solo la prepara y la muestra en **Inicio**; recién comienza al tocar **Iniciar bicicleteada**, **Iniciar caminata** o **Iniciar trote**. Desde ese momento usa la animación activa correspondiente, cambia al estado de pausa al pausar y muestra el estado de finalización al terminar. El GPS requiere permiso de ubicación, HTTPS o `localhost`, y mantener la app abierta; se activa solo al iniciar la salida. El trazado y las rutas planificadas quedan solo en el dispositivo; al iniciar sesión, Firebase sincroniza actividad, distancia, duración y el RPE opcional. El mapa puede revelar al proveedor la zona aproximada que consultás. Si pedís calcular una ruta por calles, se envían origen, destino y puntos de referencia al servicio público Valhalla. Podés cerrar una ruta en el origen para hacer un loop; el servicio puede devolver hasta tres opciones cuando hay solo origen y destino, y menos si agregás puntos de referencia. Las rutas son orientativas y conviene revisarlas antes de salir.

Durante una salida GPS, **Inicio** también muestra un mapa compacto de la ruta planificada o del trazo GPS. Si no llegó ninguna ubicación, la salida igual se puede finalizar y guardar con su duración, dejando la distancia en cero y explicando que no se registró GPS.

En **Rutina**, el planificador semanal permite asignar una rutina guardada, marcar descanso o dejar el día sin asignar; el plan se repite cada semana. Cada tarjeta muestra al zorro según la actividad planificada y el día seleccionado tiene una vista más grande. Las escenas son ilustrativas, no pronósticos del tiempo. El plan se guarda en el dispositivo y, al iniciar sesión, también se sincroniza con Firebase. El zorro de **Inicio** refleja la rutina o el descanso de hoy cuando no hay una actividad en curso ni un registro del día con prioridad.

También podés copiar los valores nutricionales del rótulo de un producto indicando la cantidad base y su unidad, y calcular los nutrientes para la cantidad que elijas. La app no inventa datos nutricionales ni prescribe una porción; los consejos de saciedad son generales.

## Fórmulas físicas y de rendimiento

Las fórmulas que producen métricas de actividad, calorías, RPE, sueño, hidratación y nutrientes están centralizadas en [`physical-calculations.js`](./physical-calculations.js), con comentarios por función y pruebas. Los supuestos, límites y referencias para revisar su exactitud están explicados en [`PHYSICAL-CALCULATIONS.md`](./PHYSICAL-CALCULATIONS.md). La estimación de calorías y los cortes MET actuales no están validados como mediciones individuales.

## Desarrollo local

Necesitás Node.js. Instalá las dependencias y levantá Vite:

```sh
npm install
npm run dev
```

La dirección local que muestra Vite funciona para el desarrollo. Para probar service workers e instalación PWA, usá `localhost` o publicá el build por HTTPS.

### GPS en un celular conectado a la red local

Los navegadores móviles bloquean el GPS en una dirección HTTP con IP local. En Windows, generá un certificado para la IP de la computadora:

```powershell
npm run setup:lan-https
```

Mientras el servidor HTTP actual siga corriendo, descargá `http://<IP-DE-LA-PC>:5188/local-https-ca.crt` desde el celular e instalá ese certificado como autoridad de confianza en el dispositivo. Después iniciá el servidor HTTPS:

```powershell
npm run dev:lan
```

Abrí `https://<IP-DE-LA-PC>:5189/` desde el celular, concedé permiso de ubicación y mantené la app abierta durante la salida. El certificado raíz y su clave privada se guardan localmente en `.local-ssl/`, excluido de Git; Vite solo ofrece la descarga de la raíz en modo desarrollo y no la agrega al build de producción. Si la IP de la PC cambia, volvé a ejecutar `npm run setup:lan-https` y actualizá el enlace. Si usás inicio de sesión Firebase, agregá también esa IP a los dominios autorizados.

## Configuración de Firebase

1. Creá un proyecto Firebase y agregá una aplicación web.
2. En **Authentication → Sign-in method**, habilitá **Google** y elegí el correo de soporte del proyecto.
3. En **Authentication → Settings → Authorized domains**, verificá que esté el dominio donde alojes la app. Para desarrollo local, agregá el host que usás (`localhost` o `127.0.0.1`); Firebase Hosting suele estar autorizado automáticamente.
4. Creá la base **Cloud Firestore** en modo producción.
5. Copiá `.env.example` como `.env.local` y completá los valores de la aplicación web: `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID` y `VITE_FIREBASE_APP_ID`. Reiniciá Vite después de cambiar esas variables. `.env.local` está excluido de Git.
6. Publicá las reglas de `firestore.rules` desde la consola Firebase o con Firebase CLI: `firebase deploy --only firestore:rules`.

La app inicia sesión mediante una redirección a Google, adecuada para móvil. No usa Analytics. Si la publicás en Vercel en vez de Firebase Hosting, cargá las mismas cuatro variables como **Build Environment Variables** y agregá el dominio de Vercel a los dominios autorizados de Firebase Authentication.

Las reglas guardan los datos en `users/{uid}/...` y solo dejan leer/escribir al usuario autenticado cuyo UID coincide. La configuración web y la API key son visibles en el navegador; **no son secretos**. La privacidad depende de mantener las reglas de Firestore en modo restringido, no de ocultar esa clave.

Al iniciar sesión, la app combina los registros locales con los remotos: conserva entrenamientos, mediciones y planes de comida de ambos dispositivos; si el mismo ejercicio, perfil o día de comidas cambió, usa la versión con fecha de edición más reciente. Al borrar los datos con sesión y conexión, también borra la copia de Firebase y marca el reinicio para que otro dispositivo no restaure datos viejos.

## Build y Firebase Hosting

Con `.env.local` configurado:

```sh
npm run build
firebase login
firebase use --add
firebase deploy --only hosting,firestore:rules
```

`firebase.json` publica `dist/`. También podés alojar `dist/` en Vercel; Firestore y Authentication siguen funcionando desde Firebase. No subas `.env.local`, contraseñas ni tokens al repositorio.

## Datos y privacidad

- Rutinas, planificación semanal, entrenamientos, mediciones, perfil, calendario, ingredientes y preparaciones se guardan en el navegador; al iniciar sesión y tener conexión también se sincronizan con Firebase.
- Los cambios hechos offline quedan en la copia local y se suben al reconectar. Al iniciar sesión en otro dispositivo, la primera sincronización mezcla su copia local con la nube.
- Cerrá sesión en un dispositivo compartido. El inicio de sesión queda recordado en el navegador para facilitar el uso personal.
- Desde **Perfil** podés borrar la copia local y la sincronizada; para eliminar la de Firebase hace falta iniciar sesión y estar online.
- La localidad del pronóstico se escribe manualmente y no se almacena; la consulta se envía a Open-Meteo. El GPS de los recorridos al aire libre es independiente y solo se activa cuando lo iniciás; las rutas quedan locales y no se sincronizan.
- La alimentación es contenido general, no una dieta ni consejo médico. Revisá los avisos oficiales antes de actividad al aire libre.
