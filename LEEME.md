# Bridge Mobile 2.7.54 beta 3

Adaptación Android no oficial por Bundle Dev Studios. GPL v3. El proyecto se basa en [bridge. v2.7.54](https://github.com/bridge-core/editor/tree/v2.7.54). Consulta los [créditos y licencias](NOTICE.md). Los recursos compilados de https://editor.bridge-core.app se incluyen localmente. El arranque usa android.js, sin registro del service worker ni la fuente externa. El motor de la interfaz es Android System WebView. La capa Android está en Java. El Taller usa JavaScript y las API internas de bridge.

## Uso

Android 8 o superior con WebView moderno. Instala el APK y abre Bridge Mobile. Pulsa Crear en la barra superior y elige Inicio rápido. Para configurar el proyecto con las opciones avanzadas de bridge usa Proyectos → Nuevo proyecto. El objetivo predeterminado es 1.26.70. No se cambia la versión de los proyectos existentes al abrirlos. Para importar usa los controles de bridge y el selector de Android. La app tiene almacenamiento privado, separado del navegador. Para guardar una exportación pulsa el aviso de descarga de bridge y elige el destino. El envío de archivos blob admite hasta 512 MiB y depende de la memoria libre. Haz copias fuera de la app antes de borrar datos o desinstalar. Extensiones y servicios remotos pueden requerir Internet.

Atajos envía Ctrl+S, Ctrl+Z, Ctrl+Y, Ctrl+F y Esc al control activo. Ampliar oculta la barra y Atrás la recupera. Archivo abre un editor Android independiente. Abre un único archivo UTF-8 de hasta 2 MiB. Guardar sobrescribe el archivo elegido y Guardar como crea una copia. Prueba primero con copias. El borrador privado se guarda tras una pausa al escribir y al salir a segundo plano. Al recuperarlo elige Guardar como. JSON comprueba sintaxis y admite comentarios, sin verificar esquemas de Minecraft.

## Crea tu primer add-on

1. Toca **Crear → Inicio rápido**. Escribe un nombre, por ejemplo Valle lunar. El asistente propone un prefijo para que Minecraft distinga tus archivos. Puedes cambiarlo. Deja la opción de eventos activa si quieres crear reglas de juego.
2. Toca **Crear proyecto**. Se crean un paquete de comportamiento y otro de recursos vinculados. Selecciona Bloque, Objeto, Gólem o Evento.
3. Ponle nombre y personaliza sus controles. Prueba con un bloque llamado Farol nocturno y sube la luz a 12. Los dibujos muestran colores aproximados de los materiales de Minecraft.
4. Toca **Revisar cambios**. Puedes desplegar cada archivo para comprobar su contenido, volver para corregirlo o pulsar **Añadir al proyecto**. En la pantalla siguiente se puede deshacer ese guardado antes de salir de la ficha.
5. Guarda tus ediciones de bridge. Toca **Exportar .mcaddon**, elige la carpeta y abre el archivo en Minecraft. Activa ambos paquetes en un mundo de prueba. Con los trucos habilitados, usa el comando que aparece al guardar la creación. Para Farol nocturno sería `/give @s valle_lunar:farol_nocturno 1`.

La exportación del taller conserva la versión de los paquetes. Si ya has importado esa versión, sube el número en los manifiestos y mantén sincronizadas las dependencias o usa las opciones avanzadas de exportación de bridge. Exportar un .mcaddon para jugar y guardar una copia editable .brproject son operaciones distintas.

## Qué puedes hacer

- **Bloques** ofrece 12 materiales, luz y tiempo de rotura. **Objetos** ofrece 12 apariencias, brillo y tamaño de pila. Ambos usan recursos del juego y formato 1.21.90.
- **Gólem** crea una criatura pequeña con seis materiales, vida, velocidad, huevo de aparición y animación si camina. Usa un modelo propio, texturas vanilla y el idioma de respaldo en_US. Aparece por huevo o comando.
- **Evento** conecta la entrada al mundo, la rotura de un bloque o el uso efectivo de un objeto con un mensaje, texto sobre la barra o puntos de experiencia. La acción se aplica cada vez que se activa el evento. Usa @minecraft/server 2.12.0 y una entrada JavaScript directa en scripts. En proyectos 1.26.70 sencillos sin módulo de script puedes activarlo al confirmar el primer evento. Revisa las dependencias si importaste un proyecto creado con otra versión.
- Las plantillas se ofrecen para objetivos 1.21.130 en adelante. **Mis creaciones** permite editar o duplicar las últimas 100 fichas por proyecto en este dispositivo. Se guardan localmente, fuera de la copia .brproject. Los archivos del add-on sí se incluyen en la copia. Si un archivo generado se modificó manualmente, la edición guiada no lo sustituye. Guarda y cierra las pestañas que quieras actualizar.
- **Revisar → Comprobar compatibilidad** busca algunos componentes de bloques y objetos obsoletos, identificadores repetidos y errores de lectura. Una advertencia requiere valorar el formato del archivo. Nunca migra esos archivos automáticamente.
- **Idioma** añade español al selector de bridge y lo detecta en teléfonos configurados en español. También puedes activarlo en Crear → Datos → Usar bridge en español y volver a abrir la aplicación. Se incluyeron las 729 cadenas del catálogo original. Extensiones, contenido remoto, errores del compilador y ciertos textos internos pueden conservar su idioma de origen.

## Taller

- **Proyectos** permite crear y alternar proyectos locales. Guarda los archivos abiertos antes de cambiar de proyecto. Los nombres duplicados se rechazan. Para conservar ambas versiones, usa nombres distintos. Guarda una copia .brproject fuera de la aplicación. Incluye archivos guardados y excluye builds. Al importar proyectos antiguos se omiten los ajustes y extensiones globales.
- **Revisar** examina los manifiestos guardados del proyecto, los UUID, las versiones, las referencias entre paquetes y la ruta del script inicial. Toca un archivo para abrirlo. El análisis es orientativo y no comprueba todas las reglas de Minecraft.
- **IDs** busca por nombre en 3.448 entradas distribuidas en siete categorías. Un mismo identificador puede figurar en varias categorías. Toca una entrada para copiarla. Los resultados dependen del catálogo y no de la versión objetivo del proyecto.
- **Datos** consulta la publicación estable más reciente de Mojang/bedrock-samples cuando pulsas Buscar actualización. Solo actualiza los datos del buscador. Descarga siete archivos JSON, valida las categorías y guarda la nueva versión localmente. Se puede restaurar la copia incluida. No descarga código ejecutable. El autocompletado, las plantillas y los esquemas se actualizan al compilar otra APK.
- Para crear un proyecto con scripts activa Behavior Pack, usa 1.26.70 y deja desactivada la opción experimental de GameTest. Activa Script API estable para generar un módulo JavaScript, un archivo inicial BP/scripts/main.js y dependencias de @minecraft/server 2.12.0 y @minecraft/server-ui 2.4.0. El flujo experimental antiguo es independiente. Revisa script-update/SCRIPT-API.md para las versiones incluidas.

## Datos y límites

El paquete de esquemas base llega a 1.26.20. Las sugerencias para identificadores incluyen datos de 1.26.70. Elegir una versión objetivo no garantiza compatibilidad de todos los componentes ni modifica el compilador de bridge.

Las comprobaciones se basan en las referencias oficiales de [bloques](https://learn.microsoft.com/minecraft/creator/reference/content/blockreference/examples/blockcomponents/blockcomponentslist), [objetos](https://learn.microsoft.com/minecraft/creator/reference/content/itemreference/examples/itemcomponentlist), [entidades](https://learn.microsoft.com/minecraft/creator/documents/introductiontoaddentity) y [eventos](https://learn.microsoft.com/minecraft/creator/scriptapi/minecraft/server/worldafterevents).

Para compilar la aplicación y ejecutar las pruebas, consulta la [guía de desarrollo](BUILD.md).
