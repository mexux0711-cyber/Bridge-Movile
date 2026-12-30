// Superior Bridge · IMe and hirxs · GPL-3.0
package app.ime.bridgemobile;

/** Local, read-only access to the editor's browser storage, no UI framework. */
final class RescuePage {
 static final String HTML=
  "<!doctype html><meta charset=\"utf-8\">\n"+
  "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline'\">\n"+
  "<script>\n"+
  "'use strict';\n"+
  "const choices = [];\n"+
  "const cardPath = 'bridge-mobile-cards.json';\n"+
  "const check = ok => { if (!ok) throw Error('backup'); };\n"+
  "const bytes = 24576;\n"+
  "const maxFile = 512 * 1024 * 1024;\n"+
  "\n"+
  "function existingStore() {\n"+
  "  return new Promise((resolve, reject) => {\n"+
  "    const request = indexedDB.open('virtual-fs');\n"+
  "    request.onupgradeneeded = () => { request.transaction.abort(); resolve(null); };\n"+
  "    request.onerror = () => reject(request.error);\n"+
  "    request.onsuccess = () => {\n"+
  "      const db = request.result;\n"+
  "      db.onversionchange = () => db.close();\n"+
  "      resolve(key => new Promise((done, fail) => {\n"+
  "        const tx = db.transaction('virtual-fs-store', 'readonly');\n"+
  "        const get = tx.objectStore('virtual-fs-store').get(key);\n"+
  "        get.onsuccess = () => done(get.result);\n"+
  "        get.onerror = () => fail(get.error);\n"+
  "      }));\n"+
  "    };\n"+
  "  });\n"+
  "}\n"+
  "\n"+
  "// Both bridge's older directory arrays and its current {kind,data} records.\n"+
  "async function idb(get, path) {\n"+
  "  const record = await get(path);\n"+
  "  if (!record) return null;\n"+
  "  const data = record.data || record;\n"+
  "  if (!Array.isArray(data)) {\n"+
  "    check(data instanceof Uint8Array || data instanceof Blob || data instanceof ArrayBuffer);\n"+
  "    return data instanceof Blob ? data : new Blob([data]);\n"+
  "  }\n"+
  "  return {\n"+
  "    async *entries() {\n"+
  "      for (const item of data) {\n"+
  "        const key = typeof item === 'string' ? item : item.name;\n"+
  "        check(key && !/[\\\\/]/.test(key) && key !== '.' && key !== '..');\n"+
  "        const child = await idb(get, path + '/' + key);\n"+
  "        check(child);\n"+
  "        yield [key, child];\n"+
  "      }\n"+
  "    },\n"+
  "    file: key => idb(get, path + '/' + key)\n"+
  "  };\n"+
  "}\n"+
  "function opfs(handle) {\n"+
  "  return {\n"+
  "    async *entries() {\n"+
  "      for await (const [key, child] of handle.entries()) {\n"+
  "        yield [key, child.kind === 'directory' ? opfs(child) : await child.getFile()];\n"+
  "      }\n"+
  "    },\n"+
  "    file: async key => (await handle.getFileHandle(key)).getFile()\n"+
  "  };\n"+
  "}\n"+
  "async function collect(root, source) {\n"+
  "  if (!root) return;\n"+
  "  for await (const [name, dir] of root.entries()) {\n"+
  "    if (!dir.entries || name === 'bridge-temp-project') continue;\n"+
  "    choices.push({name, dir, source});\n"+
  "  }\n"+
  "}\n"+
  "async function list() {\n"+
  "  let failed = false;\n"+
  "  if (navigator.storage && navigator.storage.getDirectory) {\n"+
  "    try {\n"+
  "      const root = await navigator.storage.getDirectory();\n"+
  "      await collect(opfs(await root.getDirectoryHandle('projects')), 'OPFS');\n"+
  "    } catch (e) { if (e.name !== 'NotFoundError') failed = true; }\n"+
  "  }\n"+
  "  try {\n"+
  "    const get = await existingStore();\n"+
  "    if (get) await collect(await idb(get, 'bridgeFolder/projects'), 'IndexedDB');\n"+
  "  } catch (e) { failed = true; }\n"+
  "  const names = choices.map(project => project.name);\n"+
  "  Archive.projects(JSON.stringify(choices.map(({name,source}) =>\n"+
  "    names.indexOf(name) === names.lastIndexOf(name) ? name : name + ' (' + source + ')')));\n"+
  "  if (failed) Archive.failed();\n"+
  "}\n"+
  "\n"+
  "async function put(path, file) {\n"+
  "  check(file.size <= maxFile && Archive.entry(path, file.size));\n"+
  "  for (let off = 0; off < file.size; off += bytes) {\n"+
  "    const data = new Uint8Array(await file.slice(off, off + bytes).arrayBuffer());\n"+
  "    check(Archive.write(btoa(String.fromCharCode.apply(null, data))));\n"+
  "  }\n"+
  "}\n"+
  "function cards(name) {\n"+
  "  const prefix = 'workshop.v3.' + name + '.';\n"+
  "  const keys = Object.keys(localStorage).filter(key => key.startsWith(prefix) &&\n"+
  "    /^(local|[0-9a-f-]{36})$/i.test(key.slice(prefix.length)));\n"+
  "  if (!keys.length) return null;\n"+
  "  check(keys.length === 1);\n"+
  "  const rows = JSON.parse(localStorage.getItem(keys[0]));\n"+
  "  check(Array.isArray(rows));\n"+
  "  return new Blob([JSON.stringify({format: 'bridge-mobile/1', rows})]);\n"+
  "}\n"+
  "async function tree(dir, prefix, saved, depth) {\n"+
  "  check(depth < 64);\n"+
  "  for await (const [name, child] of dir.entries()) {\n"+
  "    check(name && !/[\\\\/]/.test(name) && name !== '.' && name !== '..');\n"+
  "    if (child.entries) {\n"+
  "      if (name !== 'builds') await tree(child, prefix + name + '/', saved, depth + 1);\n"+
  "    } else if (!prefix && name === cardPath && saved) {\n"+
  "      check(child.size <= 16 * 1024 * 1024 && JSON.parse(await child.text()).format === 'bridge-mobile/1');\n"+
  "    } else await put(prefix + name, child);\n"+
  "  }\n"+
  "}\n"+
  "async function saveProject(index) {\n"+
  "  try {\n"+
  "    const {name,dir} = choices[index];\n"+
  "    const saved = cards(name);\n"+
  "    check(Archive.begin(name + '.brproject'));\n"+
  "    await tree(dir, '', saved, 0);\n"+
  "    if (saved) await put(cardPath, saved);\n"+
  "    check(Archive.finish());\n"+
  "  } catch (e) { Archive.failed(); }\n"+
  "}\n"+
  "list().catch(() => Archive.failed());\n"+
  "</script>\n";
}
