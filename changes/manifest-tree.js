// The mobile Chromium test injects the same symbols as the component suite.
async () => {
  const {op, d, Ti, pi, Et} = window.__tree
  const project = d.instance.project
  const failures = []
  const tabs = {}
  const check = (ok, why) => { if (!ok) failures.push(why) }
  for (const [pack, dir] of [['behaviorPack','BP'],['resourcePack','RP']]) {
    const path = project.config.getAvailablePacks()[pack] + '/manifest.json'
    const editor = Object.assign(Object.create(op.prototype), {
      type:'treeEditor', parent:{getPath:()=>path}, updateSuggestions(){}
    })
    editor.createSchemaRoot()
    check(editor.schemaRoot?.location?.endsWith('/manifest/main.json'),path+' not recognized')
    function suggest(doc, keys, yes, no=[]) {
      editor.tree = Ti(editor, doc)
      const node = keys.length ? editor.tree.get(keys) : editor.tree
      editor.selections = [node]
      const values = new Set(pi(editor.getSuggestions(node)).filter(x=>x.type!=='snippet').map(x=>x.value))
      const label = path+' v'+doc.format_version+' / '+JSON.stringify(keys)+' / '+JSON.stringify(doc)
      for (const key of yes) check(values.has(key),label+' missing '+key+' among '+[...values])
      for (const key of no) check(!values.has(key),label+' unexpected '+key)
    }
    for (const format_version of [1,2]) {
      suggest({format_version},[],['header','modules'],['settings'])
      suggest({format_version,header:{}},['header'],['version','name','uuid'])
    }
    for (const format_version of [3,4]) {
      suggest({format_version},[],['header','modules','settings'])
      suggest({format_version,header:{}},['header'],['version','name','uuid','pack_scope'])
      suggest({format_version,modules:[{type:'script'}]},['modules',0],['entry','language','version'])
      suggest({format_version,modules:[{type:'data'}]},['modules',0],['version'],['entry','language'])
      suggest({format_version,dependencies:[{module_name:'@minecraft/server'}]},
        ['dependencies',0],['version','optional'])
      suggest({format_version,metadata:{}},['metadata'],['authors','product_type'])
      const row = (data,yes,no=[],keys=[])=>suggest({format_version,settings:[data]},['settings',0,...keys],yes,no)
      row({},['type','text'],['name','default','step'])
      row({type:''},['label','toggle','slider','dropdown','multiselect'],[],['type'])
      row({type:'label'},['text'],['name','default','step'])
      row({type:'toggle'},['name','text','default'],['options','defaults'])
      row({type:'slider'},['min','max','step','name','default'],['options'])
      row({type:'dropdown'},['default','options'],['min','defaults','selection_text'])
      row({type:'multiselect'},['defaults','options','selection_text'],['default','step'])
      for (const type of ['dropdown','multiselect']) row({type,options:[{}]},['name','text'],['type'],['options',0])
    }

    // Read and write only in the disposable project in this browser profile.
    const file = dir+'/manifest.json'
    const doc = await project.fileSystem.readJSON(file)
    doc.format_version = 3
    for (const section of [doc.header,...doc.modules,...(doc.dependencies||[])]) {
      for (const name of ['version','min_engine_version'])
        if (Array.isArray(section[name])) section[name]=section[name].join('.')
    }
    doc.settings = [{type:'multiselect',options:[{}]}]
    await project.fileSystem.writeJSON(file,doc,true)
    const tab = new Et(project.tabSystem, await project.fileSystem.getFileHandle(file), 'off')
    await project.tabSystem.add(tab)
    const wait = async test => {
      for (let i=0;i<160;i++) {
        if (test()) return true
        await new Promise(resolve=>setTimeout(resolve,25))
      }
      return false
    }
    if (!await wait(()=>tab._treeEditor?.schemaRoot)) {
      failures.push('No active manifest schema for '+file)
      continue
    }
    const active=tab.treeEditor
    tabs[dir]=[]
    for (const [keys,expected] of [[['settings',0],['defaults','selection_text']], [['settings',0,'options',0],['name','text']]]) {
      const before = active.propertySuggestions
      active.setSelection(active.tree.get(keys))
      check(await wait(()=>active.propertySuggestions!==before),file+' property suggestions never refreshed')
      const names = active.propertySuggestions.filter(s=>s.type!=='snippet').map(s=>s.value)
      tabs[dir].push(names)
      check(tab.isSelected && expected.every(v=>names.includes(v)),file+' tab missing '+expected)
    }
  }
  return {tabs,failures}
}
