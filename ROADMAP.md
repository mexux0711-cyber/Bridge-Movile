# Hoja de ruta de Bridge Mobile

## Plantillas para crear y compartir

**Beta 7** · La biblioteca está en **Crear → Plantillas**. Se conservan los [seis ejemplos de eventos](LEEME.md#elige-una-plantilla) en Nodos.

| Pestaña | Qué puedes hacer |
| --- | --- |
| **Incluidas** | Empezar sin conexión con plantillas de Bridge Mobile para objetos, bloques, recetas, entidades y eventos. |
| **Mis plantillas** | Guardar una creación como plantilla privada y reutilizarla en otro proyecto. |
| **Comunidad** | Probar y adaptar los cuatro ejemplos iniciales de IMe. Proponer plantillas para revisión en GitHub. |

### 1. Plantillas incluidas

- [x] Conservar el acceso a los seis ejemplos desde **Nodos** y añadirlos a la biblioteca. Filtrar por categoría, dificultad y versión de Bedrock.
- [x] Mostrar qué hace cada plantilla, qué necesita y qué archivos va a crear. Incluir una vista previa y, en los eventos, la opción **Probar**.
- [x] Personalizar con controles sencillos. Por ejemplo, en **Habilidad con recarga**, elegir el objeto del proyecto, el efecto, la duración y el tiempo de recarga sin escribir código.
- [x] Abrir el resultado en el editor correspondiente. Antes de guardar, avisar si faltan recursos o si ya existe una creación con el mismo identificador. Ofrecer elegir otro recurso o crear una copia.

**Prueba de aceptación** · Sin conexión, una persona que nunca ha programado puede elegir un objeto propio, darle una habilidad, comprobar las dos ramas y exportar el add-on sin editar archivos a mano.

### 2. Mis plantillas

- [x] Añadir **Guardar como plantilla** a las creaciones del taller. Permitir poner un nombre, una descripción y una categoría, y elegir qué valores se podrán cambiar al reutilizarla.
- [x] Incluir los recursos necesarios o pedir que se elijan en el destino. Mostrar los nombres de los objetos y bloques en lugar de exigir que el creador conozca sus identificadores.
- [x] Permitir importar y exportar una plantilla individual. Mostrar una lista de lo que se compartirá y excluir el resto del proyecto, los borradores y los datos privados.

**Prueba de aceptación** · Guardar una habilidad de la Gema lunar en un proyecto y aplicarla a un anillo de otro. El anillo debe usar su propio identificador y conservar las conexiones, las secuencias y los tiempos de la habilidad. El proyecto original debe quedar intacto.

### 3. Plantillas de la comunidad

- [x] Buscar por nombre, categoría, autor y compatibilidad. Mostrar en cada ficha el autor, la licencia, la versión, los requisitos y una vista previa.
- [x] Probar antes de guardar, sustituir los recursos que falten y descargar una copia editable para usar sin conexión. Avisar de actualizaciones y permitir revisar los cambios antes de aplicarlos, conservando las modificaciones locales.
- [x] Añadir **Compartir plantilla** como acción voluntaria. Revisar el contenido, indicar autoría y licencia, conservar los créditos de las adaptaciones y confirmar el envío desde GitHub. Guardar una plantilla privada nunca la publicará.
- [x] Validar el formato, los recursos, el tamaño y las conexiones antes de importar. Para la primera versión, aceptar datos y recursos compatibles con el taller y generar el código localmente. Rechazar scripts externos y rutas de archivo fuera de la plantilla.
- [x] Establecer la [revisión manual de los envíos](CONTRIBUTING.md) y permitir reportar contenido o solicitar su retirada en GitHub.

**Prueba de aceptación** · Un creador comparte una plantilla sin publicar su proyecto. Otro puede ver los créditos, probarla antes de guardarla, adaptarla sin conexión y mantener su copia cuando el autor publique una actualización. Una importación inválida debe explicar el problema y dejar el proyecto intacto.

### Comprobaciones pendientes

- [ ] Probar la actualización de la APK en un teléfono Android y el add-on generado en Minecraft Bedrock.
- [ ] Verificar en el teléfono el selector de documentos y la actualización desde la galería pública. Las pruebas automatizadas de la galería usan respuestas de red simuladas.
- [ ] Revisar el primer aporte externo cuando llegue. La galería inicial incluye solo ejemplos de IMe.

[Volver al proyecto](README.md) · [Guía para creadores](LEEME.md) · [Cómo contribuir](CONTRIBUTING.md)
