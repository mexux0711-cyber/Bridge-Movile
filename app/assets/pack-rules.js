// Bridge Mobile · IMe · GPL-3.0. Offline manifest rules shared by both editors.
// See changes/MANIFEST.md. changes/manifest.py reads the JSON declaration below.
(() => {
'use strict';
const definition = {
  "format": 3,
  "packs": ["BP", "RP"],
  "limits": {"settings": 50, "minOptions": 2, "options": 20},
  "selectionTextSince": "1.26.60",
  "molangSince": "1.21.130",
  "script": {
    "readSince": "2.8.0", "multiSince": "2.10.0",
    "read": ["2.12.0", "2.13.0-beta", "2.14.0-beta"],
    "change": ["2.13.0-beta", "2.14.0-beta"]
  },
  "controls": {
    "label": {"since":"1.21.110", "value":null, "query":null, "required":["type","text"]},
    "toggle": {"since":"1.21.110", "value":"boolean", "query":"query.is_pack_setting_enabled", "required":["type","text","name","default"]},
    "slider": {"since":"1.21.110", "value":"number", "query":"query.get_pack_setting", "required":["type","text","name","min","max","step","default"]},
    "dropdown": {"since":"1.21.110", "value":"string", "query":"query.is_pack_setting_selected", "required":["type","text","name","options","default"]},
    "multiselect": {"since":"1.26.50", "value":"array", "query":"query.is_pack_setting_selected", "required":["type","text","name","options","defaults"], "optional":["selection_text"]}
  },
  "versionSelectors": ["alpha", "beta", "internal"],
  "idPattern": "^(?![Mm][Ii][Nn][Ee][Cc][Rr][Aa][Ff][Tt]:)[^:\\s\\x00-\\x1f]+:[^:\\s\\x00-\\x1f]+$",
  "versionPattern": "^(?:0|[1-9][0-9]{0,4})(?:\\.(?:0|[1-9][0-9]{0,4})){2}(?:-(?:0|[1-9][0-9]*|[0-9]*[a-zA-Z-][a-zA-Z0-9-]*)(?:\\.(?:0|[1-9][0-9]*|[0-9]*[a-zA-Z-][a-zA-Z0-9-]*))*)?(?:\\+[0-9A-Za-z-]+(?:\\.[0-9A-Za-z-]+)*)?$"
};
const {controls, limits, selectionTextSince} = definition;
const types = Object.keys(controls);
for (const spec of Object.values(controls)) spec.fields = spec.required.concat(spec.optional || []);
const fields = new Set(Object.values(controls).flatMap(c => c.fields));
const idPattern = new RegExp(definition.idPattern);
const versionPattern = new RegExp(definition.versionPattern);
const id = name => typeof name === 'string' && idPattern.test(name);
const semver = value => typeof value === 'string' && versionPattern.test(value);
const object = x => x && typeof x === 'object' && !Array.isArray(x);
const text = x => typeof x === 'string' && x.length > 0;
const numeric = x => Number.isFinite(x) && Number.isFinite(Math.fround(x));
function compare(a, b) {
  const parts = x => (Array.isArray(x) ? x.join('.') : String(x)).split(/[+-]/,1)[0].split('.');
  const left = parts(a), right = parts(b);
  if ([left,right].some(v => v.length !== 3 || !v.every(n => /^(0|[1-9][0-9]*)$/.test(n)))) return NaN;
  return left[0]-right[0] || left[1]-right[1] || left[2]-right[2];
}
function supports(type, version) {
  return types.includes(type) && compare(version, controls[type].since) >= 0;
}
function minimum(settings) {
  let version = controls.label.since;
  for (const row of settings) {
    if (!types.includes(row?.type)) continue;
    const since = row.type === 'multiselect' && row.selection_text !== undefined
      ? selectionTextSince : controls[row.type].since;
    if (compare(since, version) > 0) version = since;
  }
  return version;
}
function validate(settings, {pack, version, format = definition.format} = {}) {
  const tr = globalThis.BridgeLocale?.text || (s => s);
  const issues = [], used = new Set();
  const issue = (field, message, level='error') => issues.push({field, message, level});
  if (settings === undefined) return issues;
  if (format !== definition.format)
    issue('format_version', tr('Para usar configuraciones elige el formato 3.'), format > definition.format ? 'warning' : 'error');
  if (pack && !definition.packs.includes(pack))
    issue('settings', tr('Solo los paquetes de comportamiento y recursos admiten configuraciones.'));
  if (!Array.isArray(settings) || !settings.length || settings.length > limits.settings) {
    issue('settings', tr('Incluye de 1 a 50 controles u omite settings.'));
    return issues;
  }
  if (version !== undefined && compare(version, minimum(settings)) < 0)
    issue('settings', tr('Estas opciones necesitan Minecraft ') + minimum(settings) + '+.', 'warning');
  for (const [index,row] of settings.entries()) {
    const base = 'settings[' + index + ']';
    const error = (key, message, level) => issue(base + '.' + key, message, level);
    if (!object(row) || !text(row.type)) {
      error('type', tr('Indica el tipo de control.'));
      continue;
    }
    if (!types.includes(row.type)) {
      error('type', tr('Control desconocido. Revisa el JSON antes de exportar.'), 'warning');
      continue;
    }
    const spec = controls[row.type];
    for (const key of Object.keys(row)) {
      if (fields.has(key) && !spec.fields.includes(key))
        error(key, tr('Esta propiedad pertenece a otro tipo de control.'));
    }
    if (typeof row.text !== 'string') error('text', tr('Escribe un texto o una clave de traducción.'));
    if (!spec.value) continue;
    if (!id(row.name)) error('name', tr('Usa un ID propio, por ejemplo taller:luz.'));
    else if (used.has(row.name)) error('name', tr('Este ID de configuración está repetido.'));
    else used.add(row.name);
    if (row.type === 'toggle' && typeof row.default !== 'boolean')
      error('default', tr('Elige true o false.'));
    if (row.type === 'slider') {
      const {min, max, step, default:value} = row;
      for (const key of ['min','max','step','default'])
        if (!numeric(row[key])) error(key, tr('Introduce un número válido.'));
      if (numeric(min) && numeric(max) && min >= max)
        error('max', tr('El máximo debe superar el mínimo.'));
      if (numeric(step) && Math.fround(step) <= 0)
        error('step', tr('El incremento debe ser positivo.'));
      if (numeric(min) && numeric(max) && numeric(value) && min < max) {
        if (value < min || value > max)
          error('default', tr('El valor inicial debe estar dentro del intervalo.'));
        else if (numeric(step) && step > 0) {
          const ticks = (value - min) / step;
          if (Math.abs(ticks - Math.round(ticks)) > 1e-6)
            error('default', tr('El valor inicial no coincide con los incrementos.'), 'warning');
        }
      }
    }
    if (!spec.fields.includes('options')) continue;
    if (!Array.isArray(row.options) || row.options.length < limits.minOptions || row.options.length > limits.options) {
      error('options', tr('Incluye entre 2 y 20 opciones.'));
      continue;
    }
    const options = new Set();
    for (const [i,option] of row.options.entries()) {
      const key = 'options[' + i + ']';
      if (!object(option) || !text(option.name) || !text(option.text))
        error(key, tr('Cada opción necesita un nombre y un texto.'));
      else if (options.has(option.name)) error(key + '.name', tr('Esta opción está repetida.'));
      else options.add(option.name);
    }
    if (row.type === 'dropdown') {
      if (!options.has(row.default)) error('default', tr('Elige un valor inicial de la lista.'));
    } else if (row.type === 'multiselect') {
      if (row.selection_text !== undefined && typeof row.selection_text !== 'string')
        error('selection_text', tr('Escribe un texto o una clave de traducción.'));
      if (!Array.isArray(row.defaults) || row.defaults.length > limits.options ||
          row.defaults.some(n => !options.has(n)) || new Set(row.defaults).size !== row.defaults.length)
        error('defaults', tr('Usa una lista de opciones válidas sin repetir.'));
    }
  }
  return issues;
}
globalThis.PackRules = Object.freeze({...definition, types, id, semver, compare, supports, minimum, validate});
})();
