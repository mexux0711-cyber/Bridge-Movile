# Bridge Mobile

[English](README.md) · **Español**

**Crea add-ons para Minecraft Bedrock en Android.** Dibuja un objeto, prepara su receta y dale una habilidad sin escribir código. Si quieres personalizar los archivos generados, puedes abrirlos en el editor de bridge.

Bridge Mobile es una adaptación comunitaria de [bridge. v2.7.54](https://github.com/bridge-core/editor/tree/v2.7.54) para Android. Es un proyecto independiente de bridge-core, Mojang y Microsoft.

**[Descargar la beta 8](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta8)** · Android 8 o superior con WebView actualizado · [GPL v3](LICENSE)

[Guía para creadores](LEEME.md)

En inglés · [Hoja de ruta](ROADMAP.md) · [Compilar y probar](BUILD.md) · [Cómo contribuir](CONTRIBUTING.md) · [Créditos y dependencias](NOTICE.md)

## Contribuidores

- [**IMe**](https://github.com/mexux0711-cyber) · Creador y desarrollador de Bridge Mobile.
- [**Hirxs**](https://github.com/Hirxs) · Desarrollador de Bridge Mobile.

## Beta 8 · Elige tu idioma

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
| Gólem | Seis materiales, vida, desplazamiento y animación al caminar |
| Evento | Siete formas de activación, condiciones, efectos, mensajes, recompensas, variables, esperas y repeticiones |

El taller permite editar y duplicar las creaciones guardadas en el dispositivo. **Revisar** comprueba manifiestos, UUID, dependencias y algunas incompatibilidades en bloques y objetos. **IDs** busca entre 3.448 entradas del catálogo incluido. **Datos** permite actualizar ese catálogo desde las muestras de Mojang y cambiar el idioma de la app.

## Guarda una copia de tu trabajo

Si ya usas una beta pública de IMe, guarda tus archivos y los eventos pendientes y pulsa **Proyectos → Guardar copia .brproject** antes de instalar la beta 8 sobre la versión actual. Conserva la copia fuera de la app. Desde la beta 4, las copias del taller incluyen hasta 100 fichas por proyecto. Desde la beta 5 también se guardan la distribución de los nodos y las secuencias. Para restaurarlas, pulsa **Abrir copia .brproject**. Para jugar, exporta el archivo `.mcaddon`.

## Estado de la beta

La app integra el editor local de bridge mediante Android System WebView. La selección de archivos, la exportación y el editor de texto independiente usan APIs de Android. El taller y las plantillas funcionan sin conexión una vez instalada la aplicación. Los servicios externos y algunas extensiones requieren Internet.

- El objetivo predeterminado es Bedrock 1.26.70. Los esquemas base llegan a 1.26.20, con identificadores adicionales de 1.26.70. Algunas reglas recientes pueden faltar.
- Las plantillas visuales se ofrecen desde el objetivo 1.21.130. La plantilla de entidad se limita por ahora al gólem. Los iconos de materiales del juego son orientativos. Los dibujos propios se exportan como PNG de 16 × 16.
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
