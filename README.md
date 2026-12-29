# Bridge Mobile

*Bridge v2 version for Android with improvements.*

**Crea add-ons para Minecraft Bedrock en Android.** Empieza con un formulario, revisa los archivos que va a generar y, si quieres personalizarlos, ábrelos en el editor de bridge.

Bridge Mobile es una adaptación comunitaria de [bridge. v2.7.54](https://github.com/bridge-core/editor/tree/v2.7.54) desarrollada por **IMe**. Es un proyecto independiente de bridge-core, Mojang y Microsoft.

**[Descargar la beta 4](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta4)** · Android 8 o superior con WebView actualizado · [GPL v3](LICENSE)

[Guía para creadores](LEEME.md) · [Compilar y probar](BUILD.md) · [Cómo contribuir](CONTRIBUTING.md) · [Créditos y dependencias](NOTICE.md)

## Novedades de la beta 4

El taller sigue los temas claro y oscuro de bridge. Para aprender sin escribir código, abre **Crear → Seguir un ejemplo · Gema lunar → Crear proyecto**. Ya tienes un objeto listo para personalizar. Si tienes un proyecto abierto, encontrarás el ejemplo en **Crear → Inicio rápido → Usar un ejemplo**.

1. Activa **Dibujar textura**. Prueba un diseño y cambia el color con el dedo. También puedes importar un PNG cuadrado.
2. Pulsa **Revisar cambios → Añadir al proyecto**. El taller guarda el objeto y conecta su dibujo con el paquete de recursos.
3. Toca **Crear receta para Gema lunar**. Elige un ingrediente, toca las casillas de la mesa y ajusta la cantidad. Guarda la receta y pulsa **Exportar .mcaddon**.
4. Abre el archivo en Minecraft y activa los dos paquetes en un mundo de prueba.

## Tu primer bloque

1. Pulsa **Crear → Inicio rápido**. Escribe `Valle lunar` como nombre del proyecto y conserva el prefijo sugerido.
2. Elige **Bloque**. Llámalo `Farol nocturno`, elige un material y sube la luz a 12.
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
| Evento | Al entrar al mundo, romper un bloque o usar un objeto, mostrar un mensaje o dar experiencia |

El taller permite editar y duplicar las creaciones guardadas en el dispositivo. **Revisar** comprueba manifiestos, UUID, dependencias y algunas incompatibilidades en bloques y objetos. **IDs** busca entre 3.448 entradas del catálogo incluido. **Datos** permite actualizar ese catálogo desde las muestras de Mojang y activar la traducción al español de bridge.

## Guarda una copia de tu trabajo

Usa **Proyectos → Guardar copia .brproject** antes de desinstalar o borrar datos. Las copias hechas desde el taller de la beta 4 incluyen los archivos guardados y hasta 100 fichas con sus dibujos. Pulsa **Abrir copia .brproject** para recuperarlas. Las copias anteriores conservan los archivos que guardaste, pero carecen de fichas. Para jugar, exporta el archivo `.mcaddon`.

## Estado de la beta

La app integra el editor local de bridge mediante Android System WebView. La selección de archivos, la exportación y el editor de texto independiente usan APIs de Android. El taller y las plantillas funcionan sin conexión una vez instalada la aplicación. Los servicios externos y algunas extensiones requieren Internet.

- El objetivo predeterminado es Bedrock 1.26.70. Los esquemas base llegan a 1.26.20, con identificadores adicionales de 1.26.70. Algunas reglas recientes pueden faltar.
- Las plantillas visuales se ofrecen desde el objetivo 1.21.130. La plantilla de entidad se limita por ahora al gólem. Los iconos de materiales del juego son orientativos. Los dibujos propios se exportan como PNG de 16 × 16.
- Los eventos usan `@minecraft/server` 2.12.0. El taller incluye tipos locales para las versiones estables 2.x admitidas de Server y Server UI.
- Se probaron los generadores, los controles del taller, la persistencia y el contenido de una exportación en Chromium. Quedan pendientes las pruebas en Android físico y la ejecución del add-on en Minecraft.

## Desarrollo

El repositorio contiene el código fuente de la adaptación, los cambios sobre bridge y las pruebas. La primera preparación descarga recursos de terceros con versiones y sumas de comprobación fijadas. Las claves privadas de firma se mantienen fuera del repositorio.

```bash
git clone https://github.com/mexux0711-cyber/Bridge-Movile.git
cd Bridge-Movile
python3 bootstrap.py
bash build.sh
```

Consulta los [requisitos de compilación](BUILD.md) antes de comenzar. Las contribuciones son bienvenidas, especialmente las pruebas de accesibilidad, pantallas pequeñas, traducción y compatibilidad con Bedrock.
