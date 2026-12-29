# Autoría y componentes

[IMe](https://github.com/mexux0711-cyber) creó Bridge Mobile, una adaptación independiente para Android. El equipo de desarrollo está formado por IMe y [Hirxs](https://github.com/Hirxs).

La adaptación se distribuye bajo la [GNU General Public License v3.0](LICENSE). Las herramientas y recursos de terceros mantienen sus propios términos.

- [bridge-core/editor, v2.7.54](https://github.com/bridge-core/editor/tree/d60e0227c65a15678e186193fb68bba38181ffa7) es el editor de origen. El proceso de preparación descarga recursos compilados de [bridge.](https://editor.bridge-core.app/) y aplica las modificaciones incluidas en este repositorio.
- [bridge-core/editor-packages](https://github.com/bridge-core/editor-packages/tree/2cc275867db40df68905b96ebf401848a7e6b683) proporciona definiciones y plantillas. Se usa el paquete distribuido con [esta revisión del editor](https://github.com/bridge-core/editor/tree/e701d172cd292d0e87364ea48b2d96d76ce15620). Consulta el [aviso MIT](app/assets/LICENSE-packages.txt).
- Las declaraciones de tipos de Microsoft proceden de los paquetes @minecraft en npm. Consulta la [licencia MIT](script-update/LICENSE-Minecraft.txt) y las [versiones fijadas](script-update/sources.json).
- Las listas de identificadores se generan a partir de [Mojang/bedrock-samples v1.26.70.3](https://github.com/Mojang/bedrock-samples/tree/v1.26.70.3/metadata/vanilladata_modules). Los archivos de origen se descargan durante la preparación y se rigen por el [aviso de Mojang](modern/license.md).
- Las herramientas externas de Android, Eclipse y Java son dependencias de compilación. Consulta las fuentes y sumas de verificación en [dependencies.json](dependencies.json).

Minecraft es una marca de sus respectivos titulares. Esta aplicación es un proyecto de la comunidad y no cuenta con patrocinio ni aprobación oficial de Mojang o Microsoft.
