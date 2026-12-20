# Cálculos físicos y de rendimiento

Este documento describe los cálculos que Ritmo mantiene en `physical-calculations.js`. La interfaz y el guardado de datos siguen en `app.js` y en los módulos visuales; las fórmulas y reglas que generan métricas quedan centralizadas aquí para poder inspeccionarlas y probarlas por separado.

## Alcance y cautela

Extraer una fórmula a un módulo no demuestra que sea exacta. Los cálculos conservan las reglas existentes de la app; esta separación facilita revisar sus supuestos, reemplazarlos con una fuente validada y cubrirlos con pruebas. Las calorías son estimaciones, la distancia GPS depende de la señal y el RPE es una escala de percepción, no una evaluación clínica.

## Actividad, rutas y GPS

- `calculateDistanceMetersBetweenPoints` usa Haversine entre pares `[latitud, longitud]`, suponiendo una Tierra esférica con radio fijo de 6.371.000 m. No mide desnivel ni corrige la curvatura elipsoidal; en la práctica, el error GPS puede ser mayor que la diferencia del modelo.
- `calculateRouteDistanceKm` suma las distancias entre puntos consecutivos. `calculateRouteCumulativeDistancesKm` devuelve esos subtotales alineados con cada punto.
- `decodePolyline6` convierte la geometría codificada del servicio de rutas a coordenadas. `calculateStreetRouteInstructions` asocia el índice de cada maniobra con la distancia acumulada de las piernas anteriores.
- `calculateRouteProgressKm` toma el punto muestreado más cercano y lo acepta si queda a 100 m o menos. No proyecta sobre el segmento de ruta ni realiza map matching.
- `calculateGpsSegment` rechaza un salto si su velocidad aparente supera 55 m/s. Ignora movimiento menor que `max(3 m, 35 % de la suma de las precisiones GPS)`; si acepta el tramo, calcula `km/h = metros / segundos × 3,6`.
- `isGpsAccuracyAcceptable` solo acepta una lectura con precisión horizontal de hasta 50 m. `calculateRouteDistanceRemainingMeters` convierte la diferencia de progresos de km a metros y limita resultados negativos a cero.
- `calculateHeadingEndpoint` proyecta un punto según rumbo y distancia usando el mismo modelo esférico. `normalizeHeadingDegrees` normaliza ángulos; `getDeviceHeadingDegrees` interpreta los campos de orientación que ofrece el navegador.
- `getLocationMapZoom` traduce precisión GPS a zoom de mapa; afecta la vista, no la distancia registrada. `formatDistanceToTurn` convierte metros a la etiqueta visual de navegación.
- `metersToKilometers`, `millisecondsToSeconds`, `minutesToSeconds`, las variantes de redondeo y `roundDistanceKm` realizan conversiones explícitas de unidades/precisión. Las rutas guardadas manualmente se redondean a 0,001 km.
- `formatMeasurementValue` y `PHYSICAL_UNIT_LABELS` presentan los resultados de ejercicios y mediciones con sus unidades.
- `calculateHydrationDisplay` calcula el volumen representado por recipiente, la cantidad mostrada y el texto de resumen. La ilustración muestra como máximo seis botellas, pero eso no limita el volumen registrado; `getHydrationVisualState` usa cortes de 1.000 y 2.000 ml solo para la expresión del zorro.
- `calculateElapsedDurationMs`, `calculateRemainingDurationMs`, `floorMillisecondsToSeconds`, `ceilMillisecondsToSeconds`, `normalizeDurationSecondsToMs`, `calculateNonnegativeElapsedSeconds`, `accumulateDistanceMeters` y `updateMaximumSpeedKmh` realizan el mantenimiento de cronómetros y acumuladores de actividad.
- `formatDistance`, `formatActivityDuration`, `formatPace`, `formatSpeed` y `formatSpeedKmh` muestran las unidades derivadas. El ritmo se calcula como segundos/km; la velocidad media como km/(segundos/3.600).
- `calculateCardioAutoSplits` reconstruye tramos desde muestras GPS con distancia y tiempo acumulados. El valor predeterminado es 1 km para caminata/trote y 5 km para ciclismo; admite intervalos personalizados de 0,1 a 100 km. Si faltan muestras, no inventa tiempos parciales; `sliceCardioRouteByDistance` recorta los segmentos GPS para asociarlos a cada tramo.
- Antes de preparar una salida GPS, se puede cambiar el intervalo de bloque. La preferencia queda guardada por actividad en el perfil local (y se sincroniza junto al perfil si Firebase está conectado). Al cruzar cada distancia configurada, la app calcula el tiempo de ese bloque desde las muestras GPS y usa la voz disponible del dispositivo para anunciar la distancia acumulada y el ritmo medio del bloque; en ciclismo anuncia la velocidad media. Sin TTS, el último aviso queda visible en pantalla.
- `calculateCardioBlocksRpe` ignora bloques `isWarmup`, promedia el RPE del resto y combina promedio × 0,6 con máximo × 0,4; no agrega bonus por cantidad de bloques. `getCardioFoxActivity` selecciona la pose oficial según actividad y RPE.
- El desglose de cardio conserva sus bloques, valores RPE e intervalo usado en los datos de la actividad. La ruta GPS y las muestras temporizadas permanecen locales; el resumen, los bloques, el intervalo y las preferencias pueden sincronizarse, pero las coordenadas no se envían a Firebase.
- La escena guarda el contexto meteorológico consultado y la hora registrada al inicio y al fin. Si no había pronóstico o la actividad es anterior a este registro, la vista indica que faltan esos datos y utiliza una escena ilustrativa neutra, no una condición real inferida.

## Estimación de calorías

`getDistanceActivityMet` asigna un MET fijo a cada actividad según su velocidad media. `estimateActivityCalories` calcula la velocidad desde la distancia y duración, busca el MET y aplica:

```text
kcal activas ≈ (MET - 1) × 3,5 × peso_kg × duración_minutos / 200
```

Se resta 1 MET para mostrar energía activa aproximada, no gasto bruto. Se usa la medición de peso válida más reciente (`getLatestWeightKg`); si no hay peso válido o no se reconoce la actividad, no se muestra el cálculo. `formatCalories` marca el resultado con `≈`.

La tabla de MET que hoy está codificada en `getDistanceActivityMet` es:

| Actividad | Velocidad (km/h) | MET |
|---|---:|---:|
| Caminata | < 3,2 / < 4 / < 4,8 / < 5,6 / < 6,4 / < 7,1 / desde 7,1 | 2,3 / 2,8 / 3 / 3,8 / 4,8 / 5,5 / 7 |
| Trote | < 6,4 / < 6,8 / < 7,7 / < 8,4 / < 9,3 / < 10,1 / < 10,8 / < 11,3 / < 12,9 / desde 12,9 | 3,3 / 6,5 / 7,8 / 8,5 / 9 / 9,3 / 10,5 / 11 / 11,8 / 12 |
| Ciclismo | < 16,1 / < 19,3 / < 22,5 / < 25,7 / < 32,2 / desde 32,2 | 4 / 6,8 / 8 / 10 / 12 / 16,8 |

**Límite conocido:** el repositorio no identifica la edición, actividad o referencia de la que se copiaron estos cortes y valores MET. No se deben considerar validados por el solo hecho de estar en el código. Para contrastar actividades y MET, consultar el [Compendium of Physical Activities](https://pacompendium.com/) y documentar la edición/código que corresponda antes de cambiar la tabla. El Compendium estandariza intensidades de actividades; no convierte una estimación individual en una medición de calorías.

## RPE de rutina

`calculateRoutineRpe` excluye entradas con `category: 'warmup'`, toma los RPE válidos (1 a 10), calcula promedio × 0,6 + máximo × 0,4 y agrega el bonus según cantidad de series efectivas: 0,5 entre 16 y 24; 1 desde 25. Redondea y limita el resultado a 1–10. La cuenta del bonus usa todas las series no `warmup`; promedio y máximo usan solo las que tienen RPE válido. `routineRpeActivity` transforma ese número en el estado del zorro.

Es una regla explícita de producto, no una fórmula clínica. En el resumen se puede corregir manualmente.

## Sueño, hidratación y alimentación

- `parseClockTimeMinutes`, `calculateSleepDurationMinutes` y `calculateTimeInBedMinutes` convierten horas HH:MM y calculan duración; el tiempo en cama admite cruzar medianoche. `calculateAverageSleepMinutes` calcula el promedio aritmético redondeado de los registros que recibe. `splitSleepDurationMinutes`, `formatSleepDuration` y `formatCompactSleepDuration` solo representan esa duración.
- `getSleepVisualState` asigna una expresión ilustrativa según los cortes de 300, 360 y 420 minutos. `isSleepDurationBelowThreshold` centraliza el corte de 360 minutos usado por los renderizadores. Esos cortes no diagnostican ni determinan una recomendación de sueño.
- `calculateHydrationTotalMl` suma los registros de agua que recibe; `formatWaterVolume` los expresa en ml o litros. El filtro por día se aplica antes de llamar a la función. No calcula una necesidad personal de hidratación.
- `scaleNutrientValue` multiplica el nutriente informado en el rótulo por `cantidad elegida / cantidad base`. `calculateServingCount` calcula cuántas porciones declaradas representa una cantidad. Ambos dependen de que los valores de entrada sean correctos y no completan nutrientes ausentes.
- `calculateTimedExerciseResult` guarda segundos redondeados o minutos con dos decimales, sin superar el objetivo cargado. No deduce repeticiones ni aplica progresión de cargas.

## Inventario de funciones

Cada función exportada también tiene un comentario JSDoc en `physical-calculations.js`, describiendo su propósito y método. Las pruebas automatizadas están en `tests/physical-calculations.test.js` y `tests/routine-rpe.test.js`; prueban reglas del código, no su validez científica.

