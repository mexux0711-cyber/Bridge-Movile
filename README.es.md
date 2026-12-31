<img src="app/assets/img/superior.png" width="104" height="104" alt="Superior Bridge">

# Superior Bridge para Android

[English](README.md) · **Español**

**Crea add-ons para Minecraft Bedrock en Android.** Dibuja un objeto, prepara su receta y dale una habilidad sin escribir código. Si quieres personalizar los archivos generados, puedes abrirlos en el editor de Superior Bridge.

Superior Bridge es una adaptación comunitaria de [bridge. v2.7.54](https://github.com/bridge-core/editor/tree/v2.7.54) para Android. Es un proyecto independiente de bridge-core, Mojang y Microsoft.

## Android beta 21 · Compilación y revisión de exportaciones

**[Descargar la APK universal firmada](https://github.com/mexux0711-cyber/Bridge-Movile/releases/download/v2.7.54-beta21/SuperiorBridge-2.7.54-beta21.apk)** · [Notas de la versión](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta21) · [Windows x64 r17](https://github.com/mexux0711-cyber/Bridge-PC/releases/tag/v0.1.0-beta.1) · [GPL v3](LICENSE)

`2.7.54-beta21` · `versionCode` 28 · 17.167.398 bytes · [SHA-256](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta21/installation/RELEASE.md) · [Código fuente](https://github.com/mexux0711-cyber/Bridge-Movile/commit/f4c6cc1b5526aaab62985a21992ddd3a594ee5c7)

Guarda los cambios antes de exportar. Superior Bridge revisa juntos los scripts, los manifiestos y los bloques. Si un error detiene la exportación, abre **Diagnóstico del proyecto** para localizar el archivo y la línea. Puedes guardar una copia `.brproject` incluso si hay errores. Si alguna comprobación queda incompleta, prueba ese comportamiento en Bedrock.

[Cómo revisar la exportación](LEEME.md#revisar-la-exportación) · [Pruebas y SHA-256 (EN)](quality/COMPILER-21-REVIEW.md) · [Instalación y arranque (EN)](installation/README.md)

## Reparación de bloques y tiempos de animación

Revisa juntas las correcciones de colocación en **Diagnóstico del proyecto**. Al volver a crear una losa de ejemplo, el taller reutiliza su modelo si sigue intacto. Si has editado el modelo, puedes conservarlo y crear otro independiente.

Si al duplicar una clave ya hay otra en el destino, compara las poses antes de reemplazarla. Al cancelar se conservan las claves, la selección y el historial de cambios. Abre **Pose** para revisar las claves cercanas de proyectos anteriores. El editor protege la rotación relativa a la entidad y avisa si una animación puede activarse dos veces.

Elige una orientación fija, cuatro o dieciséis direcciones y activa la mitad superior o inferior por separado. Prueba las 32 combinaciones de giro y altura en la vista previa sin modificar la ficha. El giro de 16 direcciones es estable desde el formato 1.26.40.

[Guía de la actualización (EN)](quality/MAINTENANCE-20.2.md) · [Revisar claves cercanas (EN)](v3/ANIMATION.md) · [Colocación de bloques (EN)](quality/PLACEMENT.md)

### Editor de animaciones

Abre el [ejemplo editable de Brisa](examples/Brisa-Look.brproject) en **Crear → Entidad → Brisa → Animaciones**. Elige **Editar** junto a **Reposo**, toca la cabeza, selecciona el rombo central y gira el aro verde. Pulsa **Revisar y guardar** para comparar los archivos.

Para crear una animación desde cero, sigue la [guía de un segundo](LEEME.md#anima-a-brisa). También puedes guardar una animación sin asignarla a una acción. Comprueba las transiciones en un mundo de prueba de Minecraft.

### Componentes personalizados de bloques

Abre **Crear → Bloque → Componentes personalizados**. Busca el registro del bloque y revisa los cambios antes de vincular un script o añadir un mensaje de prueba. Si el bloque falta, elige **Mi bloque no aparece** en el diagnóstico y señala dónde dejó de aparecer.

[Guía en español](LEEME.md#vincula-un-componente-de-bloque) · [Pruebas de componentes (EN)](quality/CUSTOM-BLOCKS.md) · [Pruebas previas (EN)](installation/BETA21-MATRIX.md) · [Resultados de publicación (EN)](installation/BETA21-RELEASE-MATRIX.md)

## Comportamiento de entidades

Abre **Crear → Entidad** para configurar a **Vigía**. El guardián nativo usa los comportamientos de Bedrock. La variante opcional con Script API emite una sola alerta al detectar un zombi, lo persigue y vuelve a su puesto. En **Probar**, abre el historial de decisiones y toca una regla para ajustarla en **Nodos**. Guarda una copia `.brproject` para continuar en Windows.

[Tu primer guardián](LEEME.md#crea-a-vigía) · [Ejemplos editables (EN)](examples/VIGIA.md) · [Reglas (EN)](v3/AI-MODEL.md) · [Traslado por la Biblioteca (EN)](v3/AI-LIBRARY.md)

El editor requiere Android 8 o posterior, Android System WebView compatible y **al menos 3 GB de RAM física**. Recomendamos 4 GB. La ampliación virtual y la memoria de intercambio no cuentan. La beta 18.1 fue la última con soporte para 2 GB. Si aparece el aviso al iniciar, pulsa **Guardar copia sin abrir el editor**. Guarda cada proyecto fuera de la aplicación y verifica los archivos en un dispositivo compatible antes de cambiar la instalación.

## Biblioteca y medidas

Abre **Crear → Biblioteca → Comunidad → Brisa** sin conexión. Guarda a Brisa en **Mi biblioteca**, añade una copia independiente a otro proyecto y ajusta su altura a 15 bloques en **Entity Designer → Medir**. Compara el modelo y la caja de colisión con una puerta antes de exportar.

En inglés · [Biblioteca y Brisa](v3/LIBRARY.md) · [Medidas](v3/MEASURE.md) · [Memoria y recuperación](installation/RAM182.md)

## Selección de archivos e importación

Explora los archivos del dispositivo, elige otra aplicación compatible o abre la galería para importar imágenes. En **Ajustes de importación** puedes recordar tu método preferido o volver a **Preguntar siempre**. Al cambiar el modelo, las animaciones asignadas se mantienen.

[Guía de importación (EN)](quality/IMPORTS.md) · [Pruebas y limitaciones (EN)](quality/IMPORT-RESULTS.md)

## Entity Designer

Abre un proyecto con los dos paquetes y pulsa **Crear → Entidad**. Elige una de las nueve plantillas o abre una entidad existente. Gira el modelo con un dedo y usa dos para acercarte. Para seguir en Windows, transfiere la copia completa `.brproject`. Prueba el comportamiento dentro de un mundo de prueba.

[Guía visual de Brisa (EN)](quality/ENTITY-DESIGNER.md) · [Proyecto editable](examples/Brisa.brproject) · [Pruebas y limitaciones (EN)](quality/ENTITY-RESULTS.md)

## Estabilidad y recuperación

La exportación automática y Quick Deploy comparten el historial de versiones de cada paquete en este dispositivo. Antes de exportar, revisa las texturas de cada cara, los estados y las permutaciones. Si falla el guardado de un archivo de texto, mantén abierta la pestaña y usa **Guardar como** para conservar tus cambios.

En inglés · [Recuperación y exportación](quality/STABILITY.md) · [Pruebas de los paquetes](quality/STABILITY-RESULTS.md) · [Pruebas de instalación](installation/BETA21-RELEASE-MATRIX.md) · [Compatibilidad](installation/README.md) · [Memoria](installation/MEMORY.md) · [Compilación y pruebas](BUILD.md)

## Bloques personalizados

En **Crear → Bloque**, dibuja una textura, personaliza cada cara y gira la vista previa. Revisa las correcciones antes de guardar y exportar. [Guía (EN)](quality/BLOCKS.md) · [Resultados (EN)](quality/BLOCK-RESULTS.md) · [Capturas](evidence/blocks17)

## UI Designer

Abre **Crear → UI Designer** para diseñar una barra de experiencia, una tienda o un menú de ajustes para cada jugador. Prueba los controles en **Vista previa** y compara los archivos antes de guardar. Para seguir editando en Windows beta 1 r17, transfiere una copia completa del proyecto en formato `.brproject`.

[Primeros pasos](LEEME.md#ui-designer) · [Descargar cinco ejemplos (ZIP)](https://github.com/mexux0711-cyber/Bridge-Movile/raw/refs/heads/main/examples/SuperiorBridge-UI-Designer-examples.zip) · [Guía de ejemplos en inglés](quality/UI-EXCHANGE.md) · [Pruebas y límites en inglés](quality/UI-RESULTS.md)

## Instalación y recuperación

Si el editor no inicia, puedes consultar el error, reintentar o abrir en modo seguro. En teléfonos con poca memoria puedes reducir los efectos. La APK conserva el identificador `app.ime.bridgemobile`, la firma y la ubicación de los proyectos.

**¿Tienes instalada alguna de las betas 9 a 20.2?** Guarda una copia de tus proyectos y exporta las plantillas privadas antes de instalar la APK firmada sobre la app actual. [Instrucciones de instalación y transferencia](LEEME.md#instalar-o-actualizar).

**[Ayuda si Android rechaza la instalación](installation/PHONE.es.md)** · [English](installation/PHONE.md) · [Descargar diagnóstico opcional para Windows](https://github.com/mexux0711-cyber/Bridge-PC/releases/download/v0.1.0-beta.1/SuperiorBridge-Android-Diagnostics.zip) · [Instrucciones](https://github.com/mexux0711-cyber/Bridge-PC/tree/bd8e6184788945dfe31ea5184812d67e999c571e/android-diagnostics)

La causa del fallo de instalación en el Galaxy A17 5G sigue pendiente de confirmar. Por separado, se observaron [cierres al iniciar (EN)](installation/BETA21-MATRIX.md) en el emulador de Android 15 con WebView 124 y páginas simuladas de 16 KiB. [Resultados en emuladores](installation/BETA21-RELEASE-MATRIX.md) · [Compatibilidad y capturas](installation/README.md) · [Memoria y copias de seguridad](installation/RAM182.md) · [Recuperación](android-recovery/README.md)

## Minecraft Live Sync

Guarda los archivos y abre **Proyectos → Vincular con Minecraft**. Revisa los paquetes compilados y sus UUID antes de sincronizar. Si Android bloquea el acceso a las carpetas, usa **Quick Deploy** y comprueba el mensaje de importación dentro de Minecraft. [Guía de Live Sync en inglés](quality/LIVE-SYNC.md) · [Pruebas y límites](quality/LIVE-RESULTS.md) · [Capturas](evidence/live-sync/README.md)

Abre **Crear → Revisar → Diagnóstico del proyecto**. Revisa cada cambio antes de aplicarlo. Por ejemplo, los bloques con formato 1.26.20 o posterior usan una lista como `["dr:wood"]`. Los objetos y biomas conservan la lista dentro de un objeto.

El **Analizador de registros** agrupa mensajes repetidos y ayuda a localizar el archivo afectado. En **Definiciones de Bedrock** puedes revisar actualizaciones de datos firmadas sin reinstalar la aplicación.

En inglés · [Validación de Bedrock](quality/RELEASE.md) · [Guía de herramientas](quality/GUIDE.md) · [Pruebas de la beta 13](quality/RESULTS.md) · [Cambios en componentes](changes/BEDROCK.md)

[Guía para creadores](LEEME.md)

En inglés · [Hoja de ruta](ROADMAP.md) · [Compilar y probar](BUILD.md) · [Cómo contribuir](CONTRIBUTING.md) · [Créditos y dependencias](NOTICE.md) · [Identidad visual](brand/README.md)

## Contribuidores

- [**IMe**](https://github.com/mexux0711-cyber) · Creador y desarrollador de Superior Bridge.
- [**hirxs**](https://github.com/Hirxs) · Desarrollador de Superior Bridge.

## Beta 11 · Importar y reparar scripts

[Bridge Mobile beta 11](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta11) (`versionCode` 12) incorporó la corrección de importación de scripts de la compilación 11 de la beta 10. Superior Bridge conserva estas herramientas.

Abre **Crear → Proyectos → Importar scripts** o **Importar carpeta**. El editor recomienda `BP/scripts/` para JavaScript y TypeScript de Minecraft y reserva `BP/commands/` para comandos de Dash. Comprueba las subcarpetas y los conflictos antes de confirmar.

Para corregir una importación anterior, abre **Crear → Revisar → Revisar scripts**. Comprueba las referencias y el manifiesto, selecciona los movimientos y pulsa **Crear copia y aplicar**. En **Revisar** puedes deshacer la última operación del proyecto si los archivos afectados siguen intactos. [Pruebas y límites](changes/SCRIPT-VERIFICATION.md).

## Beta 10 · Configuración del addon

Abre **Crear → Configuración del addon**. Elige **Comportamiento** para las reglas del mundo o **Recursos** para las preferencias de cada jugador. Prueba un interruptor, un deslizador, una lista, una selección múltiple o un texto. Revisa la vista previa y los archivos antes de guardar. El manifiesto se migra solo con tu confirmación.

Prueba **Activar habilidades**. Guarda ese interruptor en Comportamiento, abre **Nodos** y elige **Habilidad con interruptor**. Conecta la rama Sí a un efecto y simula los dos estados. En Recursos puedes copiar consultas de Molang. Consulta la [guía de configuración](LEEME.md#configuración-del-addon).

**Para actualizar desde la beta 9**, guarda los archivos y haz una copia de cada proyecto. Instala la APK firmada sobre la app existente sin desinstalarla. El evento de cambio requiere una versión beta compatible de Script API. El editor conserva los experimentos y las versiones de tus dependencias.

## Beta 9 · Sugerencias de componentes

**¿Vienes de la beta 8 o anterior?** Conserva la instalación antigua hasta transferir tus copias a Superior Bridge beta 21. Las betas 9 a 21 comparten firma e identificador (`app.ime.bridgemobile`).

Abre un archivo del paquete de comportamiento y selecciona `components` en el árbol o escribe una propiedad en el editor JSON. Ambos vuelven a sugerir componentes entre 1.26.30 y 1.26.70. Los objetos también recuperan las sugerencias en 1.26.20.

- Puedes elegir el sonido de un bloque, configurar un arma cinética o dar inmunidad a la congelación a una entidad.
- Para formatos posteriores se usan las últimas sugerencias conocidas, incluso sin conexión. **Crear → Revisar → Comprobar compatibilidad** avisa si pueden faltar novedades.
- Los archivos conservan su formato original. Cada función nueva de Minecraft requiere revisar las definiciones.

## Elige tu idioma

La app usa el primer idioma compatible de la lista de Android. Si ninguno es compatible, usa inglés. Para cambiarlo, guarda tu trabajo y toca **Idioma** en la barra superior. Elige un idioma y pulsa **Aplicar y reiniciar**. La app recordará tu elección. Puedes volver a **Usar idioma del sistema** cuando quieras.

La barra, el editor y el taller incluyen español, inglés, portugués de Brasil, francés, alemán, ruso y chino simplificado. También puedes elegir japonés, coreano, neerlandés o chino tradicional para el editor con la barra y el taller en inglés. Las traducciones funcionan sin conexión.

## Usa una habilidad en dos proyectos

Abre **Crear → Plantillas**. Las 14 plantillas incluidas funcionan sin conexión. Puedes buscar por nombre, filtrar por dificultad y comprobar qué necesita cada ejemplo.

1. Elige **Habilidad con recarga**. Selecciona tu objeto, el efecto y los segundos de espera. Pulsa **Probar** para comprobar las dos ramas.
2. Toca **Usar plantilla → Revisar cambios → Añadir al proyecto**. Elige **Guardar como plantilla** y ponle un nombre.
3. Abre otro proyecto. En **Crear → Plantillas → Mis plantillas**, selecciona tu habilidad y elige un objeto del nuevo proyecto. La original queda intacta.

**Comunidad** empieza con cuatro ejemplos de IMe. Puedes guardar una copia privada, actualizar la galería manualmente y [proponer tu propia plantilla](CONTRIBUTING.md) para revisión en GitHub. La [guía](LEEME.md#biblioteca-de-plantillas) explica cómo compartir un archivo individual sin enviar el proyecto.

## Prueba una habilidad con recarga

1. En un proyecto del taller, abre **Crear → Nodos → Habilidad con recarga**.
2. Pulsa **Probar → Simular jugador → Sí**. La gema activa la visión nocturna.
3. Toca **Activar de nuevo**. El recorrido explica por qué todavía hay que esperar. Con **Esperar 30 s y activar** verás el resultado al terminar la recarga sin esperar medio minuto.

La lupa encuentra pasos por nombre o número y ayuda a conectar nodos lejanos. Puedes duplicar acciones, deshacer un cambio de nombre y corregir una conexión desde el aviso de revisión.

El taller conserva los **borradores de eventos en el dispositivo**, separados por proyecto. Confirma los cambios de cada panel con **Listo**. Para que una habilidad forme parte de la copia del proyecto o del add-on, pulsa **Revisar cambios** y guárdala. En la [guía](LEEME.md) encontrarás cómo retomar una edición y cómo funciona la simulación.

## Dale una habilidad a la Gema lunar

Con la gema en la mano, pulsa **Agacharse** en Minecraft para recibir 30 segundos de visión nocturna. Así se prepara el ejemplo en el editor.

1. Abre **Crear → Seguir un ejemplo · Gema lunar → Crear proyecto**. Con otro proyecto abierto, usa **Crear → Inicio rápido → Usar un ejemplo**, elige un nombre nuevo y pulsa **Crear proyecto**.
2. Si quieres personalizarla, activa **Dibujar textura** y pinta con el dedo o importa un PNG cuadrado. Pulsa **Revisar cambios → Añadir al proyecto**.
3. Copia el comando que aparece para conseguir la gema en el juego. Toca **Crear habilidad para Gema lunar**. Los tres nodos ya están conectados.
4. Pulsa **Probar**. Elige **Sí** para ver el efecto y cambia la respuesta a **No** para ver qué pasa si llevas otro objeto. La simulación recorre las conexiones sin ejecutar Minecraft.
5. Vuelve al editor y pulsa **Revisar cambios → Añadir al proyecto → Exportar .mcaddon**. Abre el archivo en Minecraft, activa ambos paquetes en un mundo de prueba con trucos y usa el comando que copiaste.

**Guiado** y **Nodos** son dos vistas del mismo evento. Puedes alternar entre el formulario y el lienzo táctil. En **Crear → Nodos** encontrarás seis plantillas, incluidas **Habilidad con recarga** y **Premio al minar**. La [guía para creadores](LEEME.md) explica cómo añadir condiciones, reutilizar una secuencia de acciones en varias ramas y preparar una receta.

## Tu primer bloque

1. Pulsa **Crear → Inicio rápido**. Escribe `Valle lunar` como nombre del proyecto y conserva el prefijo sugerido.
2. Pulsa **Crear proyecto → Bloque**. Llámalo `Farol nocturno`, elige un material y sube la luz a 12.
3. Pulsa **Revisar cambios**. Si te interesa el código, despliega **Ver archivos** y toca un nombre. Puedes volver atrás y ajustar los valores.
4. Selecciona **Añadir al proyecto** y después **Exportar .mcaddon**. Importa el archivo en Minecraft y activa los dos paquetes en un mundo de prueba.
5. Con los trucos activados, escribe `/give @s valle_lunar:farol_nocturno 1`.

## Qué puedes crear

| Plantilla | Controles |
| --- | --- |
| Bloque | Material, textura propia, luz y tiempo de rotura |
| Objeto | Apariencia, textura propia, tamaño de pila y brillo |
| Receta | Mesa de 3 × 3, con patrón o sin él, ingredientes y cantidad resultante |
| [Entity Designer](quality/ENTITY-DESIGNER.md) | Modelos, texturas, animaciones, colisiones, comportamientos y huevos de aparición |
| Plantilla de gólem | Seis materiales, vida, desplazamiento y animación al caminar |
| Evento | Siete formas de activación, condiciones, efectos, mensajes, recompensas, variables, esperas y repeticiones |
| [UI Designer](LEEME.md#ui-designer) | Elementos del HUD, tiendas, ajustes por jugador, formularios y vista previa local |
| Configuración del addon | Controles de comportamiento y recursos, traducciones y vista previa |

El taller permite editar y duplicar las creaciones guardadas en el dispositivo. **Revisar** comprueba manifiestos, UUID, dependencias y algunas incompatibilidades en bloques, objetos y entidades. **IDs** busca entre 3.448 entradas del catálogo incluido. **Datos** permite actualizar ese catálogo desde las muestras de Mojang y cambiar el idioma de la app.

## Guarda una copia de tu trabajo

1. En la beta 8, guarda las pestañas y los eventos pendientes. Para cada proyecto, pulsa **Crear → Proyectos → Guardar copia .brproject** y elige una carpeta fuera de la aplicación.
2. Exporta cada plantilla privada en un archivo `.brtemplate.json` aparte. Los borradores sin guardar y los ajustes quedan en la instalación anterior.
3. En **Superior Bridge beta 21**, pulsa **Crear → Proyectos → Abrir copia .brproject**. Importa las plantillas desde **Mis plantillas**. Vuelve a abrir el proyecto y comprueba tus archivos y eventos antes de eliminar una instalación anterior.

## Estado de la beta

La app integra el editor local de bridge mediante Android System WebView. La selección de archivos, la exportación y el editor de texto independiente usan APIs de Android. El taller y las plantillas funcionan sin conexión una vez instalada la aplicación. Los servicios externos y algunas extensiones requieren Internet.

- El objetivo predeterminado es Bedrock 1.26.70. Prueba las funciones nuevas en un mundo aparte, sobre todo si requieren experimentos.
- Las plantillas visuales originales se ofrecen desde el objetivo 1.21.130. Entity Designer permite crear comportamientos a partir del objetivo 1.20.80 y conserva el formato de los archivos existentes. Los iconos de materiales del juego son orientativos. Los dibujos propios se exportan como PNG de 16 × 16.
- Los eventos usan `@minecraft/server` 2.12.0 estable y admiten hasta 40 nodos cada uno. El taller incluye tipos locales para las versiones estables 2.x admitidas de Server y Server UI.
- Las pruebas automatizadas cubren los generadores, la simulación de ramas, los controles del taller y los archivos exportados. Quedan pendientes las pruebas en un teléfono Android físico y dentro de Minecraft.

Consulta el [estado del plan de plantillas](ROADMAP.md) y las comprobaciones pendientes.

## Desarrollo

El repositorio contiene el código fuente de la adaptación, los cambios sobre bridge y las pruebas. La primera preparación descarga recursos de terceros con versiones y sumas de comprobación fijadas. Las claves privadas de firma se mantienen fuera del repositorio.

```bash
git clone https://github.com/mexux0711-cyber/Bridge-Movile.git
cd Bridge-Movile
python3 bootstrap.py
bash build.sh
```

Consulta los [requisitos de compilación](BUILD.md) antes de comenzar. Las contribuciones son bienvenidas, especialmente las pruebas de accesibilidad, pantallas pequeñas, traducción y compatibilidad con Bedrock.
