## Autocompletado de Script API

Los scripts .ts y .js de BP/scripts usan los tipos de la versión declarada en BP/manifest.json. Se incluyen definiciones locales por versión estable de @minecraft/server de 2.0.0 a 2.12.0 y @minecraft/server-ui de 2.0.0 a 2.4.0, con @minecraft/common 1.3.0 y el catálogo compartido @minecraft/vanilla-data 1.26.70. Selecciona versiones compatibles con tu juego. Reabre el proyecto si editas las dependencias. No se modifican los manifiestos existentes. Las versiones 1.x y experimentales conservan las definiciones remotas de bridge.

Los paquetes de Microsoft bajo licencia MIT se descargaron de npm y se verificaron mediante SHA-512. sources.json recoge versiones, URL del paquete, integridad de npm y el SHA-256 de cada declaración local. Los 12 archivos de tipos reexportados por vanilla-data se combinaron en una sola declaración y se sustituyó export declare por export dentro del módulo ambiental de Monaco.

Para volver a descargar las declaraciones fijadas en sources.json, ejecuta `(cd script-update && python fetch.py)`.

Para regenerar el archivo de datos ejecuta `python script-update/patch.py entrada.zip salida.zip`. El cargador de bridge comprueba el tamaño en bytes del ZIP y utiliza una caché por versión. Actualiza los valores correspondientes en los módulos compilados si cambia el archivo.

Para probar el editor en un entorno local con Python, Playwright, timeout y Chromium, ejecuta `CHROME=/ruta/al/chromium bash script-update/test-offline.sh`. La prueba crea una copia temporal instrumentada de los recursos, abre un proyecto de prueba, asigna ambas dependencias de ejemplo, carga los tipos de scripts/main.ts y solicita sugerencias al servicio de TypeScript de Monaco sin acceso a Internet.
