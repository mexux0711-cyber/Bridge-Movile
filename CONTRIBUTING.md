# Contribuir a Bridge Mobile

Puedes ayudar probando la aplicación en tu teléfono, sugiriendo plantillas o revisando el código. Las mejoras deben facilitar la creación de add-ons sin obligar a aprender JSON o JavaScript.

## Proponer una plantilla

En **Crear → Plantillas → Mis plantillas**, elige una ficha y pulsa **Compartir plantilla**. Revisa el autor, la licencia, los créditos y el contenido. Desde **Proponer a la comunidad** puedes copiar la plantilla y abrir [una propuesta pública](https://github.com/mexux0711-cyber/Bridge-Movile/issues/new) en GitHub. Pega el contenido, describe cómo probarla e indica qué versión de Bedrock utilizaste. No adjuntes el proyecto ni información privada. Comprueba que puedes compartir todos los textos, diseños y adaptaciones.

Para avisar de un problema o solicitar una retirada usa el enlace de la ficha en **Comunidad**. Indica el nombre de la plantilla, su versión y el motivo. Los reportes también son públicos.

### Revisión del catálogo

1. Comprueba procedencia, autoría, licencia, créditos, descripción y compatibilidad. Rechaza contenido sin permiso, información privada, rutas externas y código ejecutable. Importa la plantilla como datos en un proyecto de prueba, comprueba los ajustes y revisa los archivos que genera.
2. Incorpora la ficha validada al arreglo `templates` de [community.json](community.json). Asigna un identificador estable y único. Al modificar una ficha ya publicada conserva su identificador y aumenta su `version`. Aumenta `revision` en cada actualización del catálogo, incluidas las retiradas.
3. Respeta el límite de 100 fichas, 96 KiB por plantilla y 1 MiB en total. Ejecuta `node v3/template-store-test.cjs` y las [pruebas de desarrollo](BUILD.md). Comprueba que se sigue ofreciendo la copia anterior sin conexión.
4. Publica la revisión después de aprobarla. El botón **Actualizar galería** lee el archivo de la rama principal. La retirada no elimina las copias privadas guardadas en otros dispositivos.

## Informar de un problema

Indica la versión de la app, Android, WebView y Minecraft, qué hiciste, qué esperabas y qué ocurrió. Si es posible, adjunta un ejemplo mínimo creado para la prueba. Elimina credenciales, datos personales y material privado antes de compartir archivos o capturas.

## Proponer un cambio

1. Crea una rama en tu copia del repositorio y mantén un objetivo concreto.
2. Edita las fuentes. Si añades un componente de Bedrock, indica en qué versión se admite y enlaza la referencia correspondiente.
3. Añade una prueba y ejecuta las [comprobaciones locales](BUILD.md). Para cambios de interfaz, revisa también una pantalla de 340 píxeles de ancho.
4. Abre una solicitud de cambios explicando el beneficio para el creador, las pruebas realizadas y las limitaciones conocidas.

Evita sobrescribir archivos del usuario sin mostrar los cambios. Conserva el acceso a versiones anteriores y proporciona una forma de volver atrás cuando sea posible.
