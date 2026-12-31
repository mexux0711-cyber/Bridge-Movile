# Superior Bridge no se instala en Android

[English](PHONE.md) · **Español** · [Notas por fabricante y versión de Android en inglés](OEM.md)

Puedes hacer estas comprobaciones desde el teléfono. **Conserva la aplicación y sus datos.** Si se abre, guarda tu trabajo, elige **Crear → Proyectos → Guardar copia .brproject** en cada proyecto y [exporta por separado las plantillas privadas](../LEEME.md#compartir-e-importar). Guarda las copias fuera de la aplicación. Si ya la desinstalaste, conserva las copias que tengas y pasa al siguiente paso.

## 1. Anota lo que apareció

Antes de cerrar el aviso, toca **Detalles** o **Más información** si aparece esa opción. Anota el texto exacto, cualquier código que empiece por `INSTALL_` y qué aplicación mostró el aviso. Si solo dice «No se instaló la aplicación», anótalo tal cual. Android a veces no muestra más detalles.

**En un Galaxy A17 5G**, ve a **Ajustes → Acerca del teléfono → Información de software** y anota las versiones de Android y One UI. Busca **Bloqueador automático** o **Auto Blocker** en Ajustes y anota si está activo. [Samsung explica qué puede bloquear](https://www.samsung.com/us/support/answer/ANS10003636/). Que esté activo por sí solo no demuestra la causa del fallo. Mantén las protecciones activadas.

## 2. Comprueba la descarga

1. Comprueba en **Ajustes → Acerca del teléfono** que tienes Android 8.0 o posterior. En **Ajustes → Almacenamiento** revisa el espacio **interno** disponible. Android necesita espacio adicional para instalar. Si hace falta, mueve a otra ubicación solo archivos personales que ya tengan copia de seguridad.
2. Descarga la **APK** de la sección **Assets** de la [publicación oficial en GitHub](https://github.com/mexux0711-cyber/Bridge-Movile/releases). El mismo archivo sirve para todos los procesadores compatibles. Evita el ZIP del código fuente, las compilaciones de desarrollo y las copias reenviadas.
3. Espera a que termine la descarga. Abre **Detalles** del archivo en Descargas o Mis archivos. Compara el tamaño exacto en bytes con el de la publicación si está disponible. El tamaño redondeado en MB no basta. Si el teléfono muestra el SHA-256, compara todos los caracteres. Si algún valor difiere, detente y vuelve a descargar la APK oficial. No necesitas instalar otra aplicación.

La beta 21 requiere al menos 3 GB de RAM física para editar. Recomendamos 4 GB. La beta 18.1 fue la última con soporte para 2 GB. Si aparece el aviso al iniciar, pulsa **Guardar copia sin abrir el editor**. Guarda cada proyecto fuera de la aplicación y verifica los archivos en un dispositivo compatible antes de cambiar la instalación. [Guía de recuperación (EN)](RAM182.md).

La [APK de la beta 21](https://github.com/mexux0711-cyber/Bridge-Movile/releases/download/v2.7.54-beta21/SuperiorBridge-2.7.54-beta21.apk) pesa **17.167.398 bytes**. Consulta su [SHA-256 exacto](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta21/installation/RELEASE.md). No utilices el tamaño redondeado para identificar la versión.

SHA-256 · Beta 21

`72001db7d0aa6b6c90db2ddf213d06a4c26e43e033c9c6241149c6a9b49be39e`

Solo para el caso de la [beta 14](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta14), el archivo es `SuperiorBridge-2.7.54-beta14.apk` y ocupa **16.495.393 bytes**. Su [SHA-256](public.json) es `d4f6cbce7ec0165041a396d55509b82ecbc2aa108a00df336e8deec6e60abc81`. Cada versión tiene sus propios valores.

**Si la aplicación se instaló pero se cierra al abrirla**, consulta las [notas de arranque (EN)](README.md). En un emulador de Android 15 con WebView 124 y páginas simuladas de 16 KiB se observaron cierres intermitentes. Seguimos investigando la causa y si afecta a dispositivos físicos.

## 3. Busca el mensaje que recibiste

- **El teléfono pregunta qué aplicación puede instalar el archivo.** Android comprueba la aplicación que abre la APK, por ejemplo Mis archivos o el navegador. Si el teléfono es tuyo, confías en la descarga verificada y las normas del dispositivo lo permiten, revisa el aviso **Instalar aplicaciones desconocidas** solo para esa aplicación. Retira el permiso temporal al terminar. [Android explica los riesgos de las fuentes externas](https://support.google.com/pixelphone/answer/7391672?hl=es).
- **Bloqueador automático, Play Protect, administrador, análisis de seguridad o desarrollador sin verificar.** Si el teléfono bloquea la instalación, detente y copia el aviso exacto. Si es un dispositivo administrado, consulta al responsable. Si el aviso menciona al desarrollador, informa al equipo de Superior Bridge. Mantén activos [Play Protect](https://support.google.com/android/answer/2812853?hl=es) y las protecciones del fabricante. Evita otros instaladores para eludir un bloqueo.
- **Conflicto, firma distinta o versión anterior.** Busca Superior Bridge y Bridge Mobile en **Ajustes → Aplicaciones**. Si existen, revisa tus otros usuarios, perfil de trabajo, Carpeta segura, Espacio privado, aplicaciones duplicadas y archivadas. Puede quedar otra copia aunque ya no veas el icono. Conserva los perfiles y las copias. Indica al equipo qué beta usabas y de dónde la descargaste. No fuerces una versión anterior.
- **Paquete inválido o error de análisis.** Comprueba la versión de Android y la descarga. Si la APK oficial sigue fallando, informa del mensaje exacto. No la descomprimas, renombres ni vuelvas a firmar.
- **Solo aparece «No se instaló la aplicación».** Si ninguna protección bloqueó la instalación, guarda el trabajo y reinicia el teléfono una vez. Abre la APK comprobada en el perfil adecuado. Si vienes de una beta oficial desde la 9, elige **Actualizar** cuando aparezca. Si esperabas actualizar y Android propone otra instalación, detente y comprueba el perfil y el archivo. [La beta 8 tiene otro procedimiento de transferencia](../LEEME.md#instalar-o-actualizar).

### Si la aplicación se instaló pero no se abre

Si al abrirla ves una pantalla blanca o negra, o si se cierra, informa de un fallo de inicio. Comprueba las actualizaciones oficiales del sistema y de WebView. [En teléfonos antiguos, Chrome puede proporcionar WebView](https://chromium.googlesource.com/chromium/src/+/HEAD/android_webview/docs/faq.md).

Si aparece la pantalla de recuperación, anota el error y pulsa **Comprobar WebView**. **Iniciar en modo seguro** evita que se vuelva a abrir el último proyecto y sus pestañas. La recuperación de proyectos necesita que WebView funcione para copiar los archivos guardados. Conserva los datos de la aplicación.

## 4. Pide ayuda sin exponer información personal

Envía al equipo un informe breve. Los [informes en GitHub](https://github.com/mexux0711-cyber/Bridge-Movile/issues) son públicos. Oculta los datos privados de las capturas o escribe solo el mensaje.

- Modelo del teléfono y versiones de Android y de la interfaz del fabricante.
- Nombre de la APK, beta, tamaño exacto si se muestra y si coincidió con la publicación.
- Beta anterior si la conoces, instalación nueva o actualización y aplicación con la que abriste la APK.
- Espacio interno libre aproximado. Indica si hay un perfil administrado o un aviso de seguridad sin identificar a la organización.
- Momento del fallo y mensaje o código exacto. Si no apareció ningún código, indícalo.

Omite cuentas, identificadores del teléfono, rutas personales, proyectos y registros completos. **El PC es opcional.** Si el propietario autoriza el diagnóstico por USB y las normas del dispositivo lo permiten, la [herramienta para PC](https://github.com/mexux0711-cyber/Bridge-PC/tree/bd8e6184788945dfe31ea5184812d67e999c571e/android-diagnostics) tiene un modo de solo lectura. Puede que no logre recuperar un error anterior. [Descargar el ZIP para Windows](https://github.com/mexux0711-cyber/Bridge-PC/releases/download/v0.1.0-beta.1/SuperiorBridge-Android-Diagnostics.zip).
