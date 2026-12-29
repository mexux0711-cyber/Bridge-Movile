from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__("os").environ["CHROME"],args=['--no-sandbox'])
 p=b.new_page(viewport={'width':412,'height':825},is_mobile=True,has_touch=True,locale='en')
 p.on('pageerror',lambda e: print('ERR',str(e)[:170]))
 p.on('console',lambda m:print(m.text[:160]) if m.type=='error' else None)
 p.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://localhost:8719') else r.abort())
 p.goto('http://localhost:8719/')
 p.get_by_text("New Project",exact=True).first.click(timeout=9000);p.wait_for_timeout(500)
 p.locator("input[type=text]").first.fill("Prueba");p.get_by_role("button",name="Create",exact=True).last.click(timeout=3500)
 p.get_by_text('manifest.json',exact=True).first.click(timeout=9000)
 p.wait_for_timeout(2000)
 print(p.evaluate("""async()=>{
 const app=await getA.getApp(), proj=app.project, fs=app.fileSystem;
 const monaco=await getM(), ts=monaco.languages.typescript;
 const bp=proj.config.resolvePackPath("behaviorPack","manifest.json");
 const m=await fs.readJSON(bp);
 m.dependencies=[{"module_name":"@minecraft/server","version":"2.12.0"},{"module_name":"@minecraft/server-ui","version":"2.4.0"}];
 await fs.writeJSON(bp,m);
 let path=proj.config.resolvePackPath("behaviorPack","scripts/main.ts");
 await proj.typeLoader.setTypeEnv(path);
 const defs=Object.keys(ts.typescriptDefaults.getExtraLibs());
 window.monaco2=monaco; window.ts2=ts;
 return [path,defs.slice(-6),getA.fileType.get(path)?.id]
 }"""))
 print(p.evaluate("""async()=>{
 const src='import {world} from "@minecraft/server"; import {ActionFormData} from "@minecraft/server-ui";\\nworld.\\nnew ActionFormData().';
 const model=monaco2.editor.createModel(src,"typescript",monaco2.Uri.file("mainTest.ts"));
 await new Promise(r=>setTimeout(r,1500)); const uri=model.uri, getWorker=await ts2.getTypeScriptWorker();
 const worker=await getWorker(uri);
 const data=[];
 for(const pos of [src.indexOf('world.')+6,src.length]){
 const list=await worker.getCompletionsAtPosition(uri.toString(),pos,{});
 data.push(list?.entries.map(e=>e.name).slice(0,50));
 }
 if (!data[0]?.includes("sendMessage") || !data[1]?.includes("button")) throw Error("Missing official Script API completions"); return data
 }"""))
 b.close()
