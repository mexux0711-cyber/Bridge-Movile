# Compilar Bridge Mobile

## Entorno

Usa Linux x86_64 con Java 21 (incluido keytool), Python 3.10 o superior, Bash, curl, unzip y zip. Para las pruebas también necesitarás Node.js 20 o superior, Playwright para Python y un ejecutable Chromium. Ejecuta los comandos desde la raíz del repositorio.

## Preparación y firma local

```bash
python3 bootstrap.py
bash build.sh
```

La primera orden prepara las herramientas y descarga los archivos enumerados en [dependencies.json](dependencies.json). Verifica SHA-256 antes de usarlos. Los tipos de Script API se descargan de npm con el registro de integridad de [script-update/sources.json](script-update/sources.json). Si una URL deja de servir los bytes esperados, revisa el origen antes de modificar el registro. Para regenerar los archivos con los mismos datos locales puedes volver a ejecutar la preparación.

El compilador solicita una contraseña de al menos seis caracteres en la terminal. En la primera ejecución crea una clave local en `sign.p12`. Conserva esa clave de forma privada para actualizar tus propias compilaciones. Una firma distinta impide instalar tu compilación sobre otra ya instalada. Exporta los proyectos antes de retirar una versión.

El resultado se guarda en `BridgeMobile-beta7.apk`. El último paso comprueba la firma con apksigner. Las diferencias entre claves y marcas de tiempo hacen que dos compilaciones puedan tener distintos hashes.

## Estructura

| Ruta | Función |
| --- | --- |
| [app/Main.java](app/Main.java) | WebView, controles nativos, selección de archivos y exportación |
| [app/TextEditor.java](app/TextEditor.java) | Editor independiente con borradores y validación JSON |
| [app/assets/workshop.js](app/assets/workshop.js) | Proyectos, revisión y catálogo |
| [creator-ui.js](app/assets/creator-ui.js) y [workshop.css](app/assets/workshop.css) | Interfaz del asistente y temas de bridge |
| [pixel-art.js](app/assets/pixel-art.js) y [art-files.js](app/assets/art-files.js) | Editor táctil y registro de las texturas en el paquete |
| [recipes.js](app/assets/recipes.js) | Mesa de trabajo y generación de recetas |
| [app/assets/creation-files.js](app/assets/creation-files.js) | Preparación de cambios, comprobaciones y restauración |
| [app/assets](app/assets) | Generadores de bloques, objetos, entidades y eventos |
| [flow-model.js](app/assets/flow-model.js) y [flow-editor.js](app/assets/flow-editor.js) | Modelo común, plantillas, formulario, historial e inspectores |
| [template-ui.js](app/assets/template-ui.js) y [template-controls.js](app/assets/template-controls.js) | Biblioteca, ajustes y sustitución de recursos |
| [template-model.js](app/assets/template-model.js) y [template-store.js](app/assets/template-store.js) | Formato, validación, copias privadas y actualización de la galería |
| [template-starters.js](app/assets/template-starters.js) y [community.json](community.json) | Ejemplos sin conexión y catálogo público revisado |
| [flow-drafts.js](app/assets/flow-drafts.js) | Borradores locales separados por proyecto y evento |
| [flow-canvas.js](app/assets/flow-canvas.js) | Lienzo, conexiones, desplazamiento y zoom táctil |
| [flow-engine.js](app/assets/flow-engine.js) | Validación, control de repeticiones y generación de JavaScript para Script API 2.12.0 |
| [flow-preview.js](app/assets/flow-preview.js) | Simulación local del recorrido sin ejecutar código del proyecto |
| [changes/prepare.py](changes/prepare.py) | Adaptaciones sobre los módulos exactos de bridge. v2.7.54 |
| [validator/multi.py](validator/multi.py) | Soporte de proyectos múltiples e importaciones |
| [v3](v3) | Traducción al español y pruebas de generadores |

Para adaptar otra versión de bridge, comprueba las API internas y los módulos importados por el taller. Actualiza los parches y las pruebas antes de cambiar las versiones fijadas. No edites los archivos generados por la preparación.

## Pruebas

Las primeras pruebas son locales y funcionan antes de descargar los recursos del editor.

```bash
node validator/test.cjs
node checks3.cjs
for f in v3/*.cjs; do node "$f"; done
```

Tras la preparación, instala Playwright en tu entorno de Python y crea un enlace llamado `chrome` en la raíz que apunte al ejecutable de Chromium. Si ya existe ese archivo, comprueba primero su destino.

```bash
ln -s "$(command -v chromium)" chrome
bash run-test ui3.py
bash run-test undo3.py
bash run-test suite.py
bash run-test beta4.py
bash run-test beta5.py
bash run-test beta6.py
bash run-test beta7.py
python3 canvas6.py
CHROME="$PWD/chrome" bash script-update/test-offline.sh
```

Se usan proyectos ficticios en Chromium. Las pruebas inspeccionan los archivos del ZIP exportado, simulan la recepción de datos en Android y comprueban la restauración de cambios. La prueba de la beta 4 dibuja, guarda, exporta y restaura una copia en un perfil nuevo. La de la beta 5 conecta y desconecta nodos, simula ramas, crea una secuencia, exporta los scripts y vuelve a editar tras restaurar en otro perfil. Prueba ambos temas. Las pruebas de la beta 6 cubren la recuperación tras recargar, el aislamiento por proyecto, la revisión de IDs, los atajos, las conexiones a distancia, la cancelación de gestos y un lienzo de 40 nodos. La beta 7 comprueba los cinco editores, la sustitución de recursos en dos proyectos, la exportación de una plantilla, la importación en un perfil limpio y las actualizaciones de la galería con respuestas de red simuladas.

Para comprobar la migración de eventos anteriores, guarda las APK como `BridgeMobile-beta4.apk`, `BridgeMobile-beta5.apk`, `BridgeMobile-beta6.apk` y `BridgeMobile-beta7.apk` en la raíz y ejecuta `python3 migration.py`. Se comprueba que un evento creado en la beta 4 y otro de la beta 5 sobreviven al cambio de versión. El último se edita tras recuperar el borrador. La beta 7 lo convierte en una plantilla sin cambiar los archivos del proyecto. Esta prueba usa Chromium y deja la instalación real para la comprobación en el teléfono.

## Prueba en un teléfono

Crea y guarda un proyecto de prueba. Comprueba el teclado, la rotación, el botón Atrás y la recuperación de borradores. Exporta un archivo con el selector del sistema, vuelve a abrir una copia y verifica que los cambios se conservan. Comprueba el resultado en un mundo de prueba de Minecraft.
