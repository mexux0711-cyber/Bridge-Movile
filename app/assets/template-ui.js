// Bridge Mobile · IMe · GPL-3.0. Render inside the workshop's themed shadow root.
'use strict';
globalThis.installTemplates=({main,dialog,el,button,field,combo,check,catalog,project,screen,start,quick,autoId,symbol,types,status,openEditor})=>{
 const F=CreationFiles,M=MobileTemplateModel,S=MobileTemplateStore,C=MobileTemplateControls;
 const tabs={included:'Incluidas',local:'Mis plantillas',community:'Comunidad'};
 const levels=['Básico','Intermedio','Avanzado'];
 const options=xs=>xs.map(id=>({id,label:id}));
 const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const text=(s,parent=main)=>el(parent,'p',s);
 const more=(s,parent=main)=>{const d=el(parent,'details','');el(d,'summary',s);return d};
 const action=(s,fn)=>button(el(main,'div','','bottom'),s,fn,'primary block');
 const own=(parent,s,fn)=>button(parent,s,fn,'flat');
 const active=node=>node.isConnected&&dialog.open;
 const names=pr=>MobileFlowUI.materialNames(pr?MobileFlowUI.assets(pr):[]);
 function reason(t,pr){
  if(!pr)return 'Crea o abre un proyecto para usar esta plantilla.';
  if(!F.root(pr,'BP'))return 'El proyecto necesita un paquete de comportamiento.';
  if(!F.target(pr)||!S.supports(pr.config.get().targetVersion,t.minVersion))return 'El proyecto necesita Bedrock '+t.minVersion+' o posterior.';
  if((t.kind==='entity'||t.options.art)&&!F.root(pr,'RP'))return 'El proyecto necesita también un paquete de recursos.';
  return '';
 }
 function icon(parent,k,o){
  if(o.art)MobileArt.preview(el(parent,'span','','thumb'),o);
  else{
   const palette=k==='entity'?MobileEntity.textures:globalThis.BedrockBasics?.[k]?.textures;
   symbol(parent,k,palette?.find(a=>a.id===o.texture)?.color||types[k][3]);
  }
 }
 function link(parent,label,title,body=''){
  const a=el(parent,'a',label,'tpl-link');
  a.href=S.repo+'/issues/new?title='+encodeURIComponent(title)+'&body='+encodeURIComponent(body);
 }
 function open(source='included',state={}){
  screen(start);
  const pr=project(),local=source==='local',community=source==='community';
  const {rows,unread}=S.readLocal(),gallery=community?S.current():null;
  let scriptProblem='';
  const cards=local?rows:(community?gallery.templates:MobileTemplateStarters.list()).map(t=>({t}));
  const resume=()=>open(source,state);
  const nav=el(main,'div','','tpl-tabs');
  nav.setAttribute('role','group');nav.setAttribute('aria-label','Plantillas');
  for(const [id,label] of Object.entries(tabs)){
   const b=button(nav,label,()=>{if(id!==source)open(id)},'');
   b.setAttribute('aria-pressed',String(id===source));
  }
  if(local){
   const actions=el(main,'div','','tpl-actions');
   own(actions,'Guardar como plantilla',()=>pickCreation(resume));
   const picker=el(actions,'input','');picker.type='file';picker.hidden=true;
   own(actions,'Importar plantilla',()=>picker.click());
   picker.onchange=async()=>{
    const file=picker.files?.[0];picker.value='';if(!file)return;
    try{
     if(file.size>M.MAX_BYTES)throw Error('Elige una plantilla de hasta 96 KiB.');
     const t=M.parse(new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer()));
     if(active(nav))detail({t},'import',resume);
    }catch(e){if(active(nav))status(e instanceof TypeError?'No se pudo leer esta plantilla. Usa un archivo JSON en UTF-8.':e.message)}
   };
   if(unread)text('No se pudieron leer algunas plantillas. Se conservan en el dispositivo.');
   if(!cards.length){text('Tus plantillas son privadas. Guarda una creación del taller para usarla en otros proyectos o importa un archivo .brtemplate.json.');return}
  }
  if(community){
   const line=el(main,'div','','tpl-actions');
   el(line,'small','Galería · '+gallery.revision);
   own(line,'Actualizar galería',async()=>{
    status('Buscando novedades en GitHub…');
    try{
     const fresh=await S.update();
     if(active(nav)){resume();status(fresh?'Galería actualizada. Tus copias se conservan.':'Ya tienes la última galería.')}
    }catch(e){if(active(nav))status(e.message)}
   });
  }
  const query=field(main,'Buscar plantillas',state.q||'',v=>{state.q=v;draw()},100);
  query.type='search';query.placeholder='Nombre, categoría o autor';
  const filter=more('Filtros');filter.open=!!state.filters;
  filter.ontoggle=()=>state.filters=filter.open;
  const choose=(label,xs,key,all)=>combo(filter,label,[{id:'',label:all},...options([...new Set(xs)])],state[key]||'',v=>{state[key]=v;draw()});
  choose('Categoría',cards.map(x=>x.t.category),'category','Todas');
  choose('Dificultad',levels,'level','Todas');
  choose('Bedrock mínimo',cards.map(x=>x.t.minVersion),'minimum','Todas las versiones');
  if(pr)check(filter,'Solo compatibles con '+pr.displayName,!!state.compatible,v=>{state.compatible=v;draw()});
  const count=el(main,'small','','tpl-count');count.setAttribute('aria-live','polite');
  const list=el(main,'div','');
  function draw(){
   list.replaceChildren();
   const q=fold(state.q||'');
   let n=0;
   for(const row of cards){
    const {t}=row;
    if(state.category&&t.category!==state.category||state.level&&t.level!==state.level||state.minimum&&t.minVersion!==state.minimum)continue;
    if(!fold([t.name,t.author,t.description,t.category,types[t.kind][0],t.minVersion].join(' ')).includes(q))continue;
    const problem=reason(t,pr)||(t.kind==='script'&&scriptProblem);
    if(pr&&state.compatible&&problem)continue;
    n++;
    const b=button(list,'',()=>{state.top=main.scrollTop;detail(row,source,resume)},'block rowTitle tpl-row');
    icon(b,t.kind,t.options);
    const tx=el(b,'span','');el(tx,'b',t.name);
    el(tx,'small',[types[t.kind][0],t.level,community||local?t.author:'',local||community?'v'+t.version:''].filter(Boolean).join(' · '));
    if(pr&&problem)el(tx,'small',problem,'warning');
    if(community){
     const prev=lastCopy(rows,t);
     if(prev)el(tx,'small',prev.t.version<t.version?'Nueva versión · Revisar cambios':'Copia guardada',prev.t.version<t.version?'info':'signal');
    }
   }
   count.textContent=n===1?'1 plantilla':n+' plantillas';
   if(!n){text('No hay coincidencias.',list);own(list,'Limpiar filtros',()=>open(source))}
  }
  draw();
  if(pr&&cards.some(({t})=>t.kind==='script'&&!reason(t,pr)))F.entryPoint(pr).catch(()=>{
   if(active(list)){scriptProblem='Revisa Script API en este proyecto.';draw()}
  });
  if(community){
   text('Galería revisada en GitHub. Los primeros ejemplos son de IMe. Actualiza cuando tengas conexión.');
   button(main,'Compartir una plantilla mía',()=>open('local'));
   link(main,'Informar de un problema o solicitar retirada','Revisión de la galería');
  }
  main.scrollTop=state.top||0;
 }
 function lastCopy(rows,t){
  return rows.filter(x=>x.origin==='community'&&x.t.id===t.id).sort((a,b)=>b.t.version-a.t.version)[0];
 }
 function credits(t,parent=main){
  el(parent,'small',[t.author||'Sin autor indicado',t.license||'Sin licencia indicada','v'+t.version].join(' · '));
  if(t.credits.length){const d=more('Créditos originales',parent);for(const line of t.credits)el(d,'small',line)}
 }
 function summary(t,o,pr){
  switch(t.kind){
   case 'item':return (o.shiny?'Con brillo · ':'')+'Pilas de '+o.stack;
   case 'block':return 'Luz '+o.light+' de 15 · Rotura en '+String(o.seconds).replace('.',',')+' s';
   case 'entity':return o.health+' de vida · '+({0:'Quieto',0.1:'Paseo lento',0.2:'Paseo normal',0.35:'Paseo rápido'})[o.speed];
   case 'recipe':return MobileRecipes.summary({...o,labels:Object.fromEntries(names(pr))});
   case 'script':{
    const labels=names(pr),steps=o.flow.nodes.filter(n=>['event','block','item','cooldown','effect','give','xp'].includes(n.type));
    const short=steps.slice(0,6).map(n=>{
     const {detail}=FlowModel.describe(o.flow,n,labels);
     return n.type==='cooldown'?'Recarga de '+n.seconds+' s':detail;
    });
    return short.join(' · ')+(steps.length>6?' …':'');
   }
  }
 }
 function files(t){
  const d=more('Requisitos y archivos');
  text('Bedrock '+t.minVersion+' o posterior. Necesitas un paquete de comportamiento'+(t.options.art||t.kind==='entity'?' y uno de recursos.':'.'),d);
  text(({item:'Definición del objeto en items.',block:'Definición del bloque en blocks.',entity:'Comportamiento, apariencia, modelo, textura y nombre del gólem.',recipe:'Archivo de fabricación en recipes.',script:'Evento en scripts y conexión al script inicial. El taller te avisará si hace falta activar Script API.'})[t.kind]+
   (t.options.art?' Incluye textura PNG y actualización del atlas.':''),d);
  text('Revisar cambios mostrará cada archivo antes de guardar.',d);
 }
 function changes(old,t,pr){
  const d=more('Revisar cambios · v'+old.version+' → v'+t.version);
  d.open=true;
  for(const v of [old,t]){
   el(d,'b','v'+v.version+' · '+v.name);
   text([v.description,summary(v,v.options,pr),v.author,v.license,'Bedrock '+v.minVersion].filter(Boolean).join(' · '),d);
   if(v.options.art)icon(d,v.kind,v.options);
   const details=more('Ver datos de v'+v.version,d);
   el(details,'pre',JSON.stringify(v,null,2));
  }
  text('La nueva versión se guarda aparte. Tus copias y proyectos mantienen sus cambios.',d);
 }
 function detail(row,source,previous){
  screen(previous);
  const {t}=row,pr=project(),local=source==='local',incoming=source==='import',community=source==='community';
  const again=()=>detail(row,source,previous);
  const banner=el(main,'div','','sample tpl-banner');icon(banner,t.kind,t.options);
  const heading=el(banner,'div','','long');el(heading,'b',t.name);
  el(heading,'small',t.category+' · '+t.level+' · '+t.minVersion+'+');
  if(t.author||!local||t.credits.length)credits(t);
  if(t.description)text(t.description);
  if(incoming)text('Archivo externo. Comprueba los créditos y los textos antes de guardar una copia privada.');
  const current=community?lastCopy(S.readLocal().rows,t):null;
  if(current&&current.t.version<t.version)changes(current.t,t,pr);
  if(community||incoming){
   if(!current||current.t.version<t.version)button(main,incoming?'Guardar en Mis plantillas':'Guardar copia',()=>{
    const saved=S.save(t,incoming?'import':'community');
    open('local');status(saved.exists?'Ya tienes esta copia.':'Copia guardada en este dispositivo.');
   });
   else el(main,'small','Ya tienes esta versión en Mis plantillas.','signal');
   if(community)link(main,'Reportar o solicitar retirada','Revisar plantilla '+t.id+' v'+t.version);
   if(incoming)el(more('Ver contenido del archivo'),'pre',JSON.stringify(t,null,2));
  }
  if(local){
   const tools=el(main,'div','','tpl-actions');
   own(tools,'Compartir plantilla',()=>share(t,again));
   own(tools,'Eliminar',()=>{
    screen(again);el(main,'strong','¿Eliminar «'+t.name+'»?');
    text('Se eliminará solo esta copia de Mis plantillas. Las creaciones de tus proyectos se conservarán.');
    button(main,'Cancelar',again);
    button(main,'Eliminar copia',()=>{S.remove(row);open('local');status('Se eliminó la copia local.')},'block error');
   }).classList.add('error');
  }
  files(t);
  const problem=reason(t,pr),taken=new Set();
  if(pr){
   for(const r of F.records(pr))taken.add(r.options.slug);
   if(t.kind==='script')for(const d of FlowDrafts.book(pr).list())taken.add(d.o.slug);
  }
  let name=t.options.name;
  const unique=i=>name.slice(0,40).trimEnd()+' '+i;
  let proposal=name;
  for(let i=2;taken.has(autoId(proposal));i++)proposal=unique(i);
  el(main,'b','Personalizar');
  if(proposal!==name)text('Ya hay una creación con ese nombre. Sugerimos una copia para conservar ambas.');
  const input=field(main,'Nombre de la copia',proposal,()=>{status('')});
  const panel=el(main,'div','');
  const controls=C.render({parent:panel,t,pr,el,button,combo,field,check,catalog,included:source==='included',notify:refresh});
  function read(forUse){
   const {template,bindings}=controls.read();
   const prefix=pr?.config.get().namespace,ns=F.valid(prefix||'')?prefix:autoId(prefix)||'taller',slug=autoId(input.value);
   if(forUse&&!slug)throw Error('Dale un nombre a la copia para continuar.');
   if(forUse&&taken.has(slug))throw Error('Ese nombre ya está en uso. Elige otro para conservar ambas creaciones.');
   const o=M.materialize(template,{bindings,name:forUse?input.value:t.options.name,slug:slug||'ejemplo',namespace:ns});
   if(t.kind==='recipe'){
    const labels=names(pr);
    o.labels=Object.fromEntries(M.refs(M.create('recipe',o)).map(({id})=>[id,labels.get(id)||id]));
   }
   const origin=S.credits(t);
   if(origin.length)o.templateCredits=origin;
   if(t.minVersion!=='1.21.130')o.templateMinimum=t.minVersion;
   return o;
  }
  const box=el(main,'div','','hint tpl-summary');
  box.setAttribute('aria-live','polite');
  function refresh(){
   try{box.textContent=summary(t,read(false),pr);box.classList.remove('warning')}
   catch(e){box.textContent=e.message;box.classList.add('warning')}
  }
  refresh();
  if(t.kind==='script')button(main,'Probar',()=>{
   const o=read(false),before=[...main.childNodes],position=main.scrollTop;
   const restore=()=>{screen(previous);main.replaceChildren(...before);main.scrollTop=position};
   screen(restore);
   const nm=names(pr);
   MobileFlowPreview.render({parent:main,flow:o.flow,el,button,describe:n=>FlowModel.describe(o.flow,n,nm),close:restore});
  });
  if(problem){
   text(problem);
   if(S.supports('1.26.70',t.minVersion))action('Crear proyecto',()=>quick(false,again));
   return;
  }
  text('Se abrirá una copia en el editor de '+pr.displayName+'. Podrás revisar los archivos antes de guardar.');
  action('Usar plantilla',async()=>{
   const o=read(true);
   if(t.kind==='script')await F.entryPoint(pr);
   if(active(banner)&&project()===pr)openEditor(t.kind,pr,o,again);
  });
 }
 function pickCreation(previous){
  screen(previous);el(main,'strong','Elige una creación del taller');
  const pr=project(),rows=pr?F.records(pr):[];
  if(!rows.length){text('Primero guarda una creación en tu proyecto. Al terminar, toca Guardar como plantilla.');button(main,'Ir a Crear',start);return}
  text('Solo se copiará la ficha elegida. Los borradores se quedan en tu proyecto.');
  for(const {kind,options:o} of rows){
   if(!Object.hasOwn(types,kind))continue;
   const b=button(main,'',()=>capture(kind,o,()=>pickCreation(previous)),'block rowTitle');
   icon(b,kind,o);const tx=el(b,'span','');el(tx,'b',o.name);el(tx,'small',types[kind][0]);
  }
 }
 function capture(kind,o,previous=start){
  const available=C.keys(kind,o),chosen=new Set(available.map(x=>x.id));
  const meta={name:o.name,description:'',category:types[kind][0],level:levels[0],id:'user_'+crypto.randomUUID(),credits:o.templateCredits||[],minVersion:o.templateMinimum||'1.21.130'};
  const t=M.create(kind,o,meta);
  screen(previous);el(main,'strong','Guardar como plantilla');
  text('Quedará en Mis plantillas, solo en este dispositivo.');
  field(main,'Nombre de la plantilla',meta.name,v=>meta.name=v);
  field(main,'Descripción',meta.description,v=>meta.description=v,280).placeholder='Explica cómo se usa';
  field(main,'Categoría',meta.category,v=>meta.category=v,40);
  combo(main,'Dificultad',options(levels),meta.level,v=>meta.level=v);
  if(available.length){
   el(main,'h3','Ajustes rápidos');
   text('Elige qué se podrá cambiar desde la ficha. En el editor siempre podrás modificar la copia completa.');
   for(const {id,label} of available)check(main,label,true,v=>v?chosen.add(id):chosen.delete(id));
  }
  if(M.refs(t).length)text('Al usarla en otro proyecto podrás elegir con qué sustituir cada recurso propio.');
  if(t.credits.length)credits(t);
  action('Guardar plantilla',()=>{
   S.save(M.create(kind,o,{...meta,fields:[...chosen]}),'personal');
   open('local');status('Plantilla guardada. Ya puedes usarla en otros proyectos.');
  });
 }
 function share(t,previous){
  screen(previous);el(main,'strong','Compartir plantilla');
  text('Exporta solo «'+t.name+'». Los recursos propios se reemplazan por referencias genéricas. Se incluyen los textos, ajustes y créditos'+(t.options.art?', junto con el dibujo de la textura.':'.'));
  text('El proyecto, los archivos externos y los borradores quedan fuera. Revisa que tus textos no contengan datos privados y que tengas permiso para compartir los recursos.');
  let author=t.author,license=t.license;
  if(author||license||t.credits.length)credits(t);
  if(!author)field(main,'Autor o alias','',v=>author=v,64);
  if(!license)field(main,'Licencia','',v=>license=v,80).placeholder='Ej. CC-BY-4.0';
  const review=document.createElement('div');
  button(main,'Revisar contenido',()=>{
   const json=S.share(t,author,license),out=M.parse(json);
   review.replaceChildren();
   credits(out,review);
   el(more('Contenido completo de la plantilla',review),'pre',JSON.stringify(out,null,2));
   text('Comprueba el contenido antes de guardarlo o enviarlo. El archivo queda en tu dispositivo.',review);
   button(review,'Exportar archivo',()=>{
    const a=document.createElement('a');
    a.download=(autoId(t.name)||'plantilla')+'.brtemplate.json';
    a.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    status('Elige dónde guardar el archivo en Android.');
   },'primary block');
   const d=more('Proponer a la comunidad',review);
   text('Copia el contenido y pégalo en la propuesta de GitHub. Al enviarla allí, la propuesta será pública. Se revisará antes de aparecer en la galería.',d);
   button(d,'Copiar plantilla',async()=>{
    try{await navigator.clipboard.writeText('~~~json\n'+json+'\n~~~');status('Contenido copiado. Pégalo en GitHub y revisa la propuesta.')}
    catch{const a=el(d,'textarea',json,'block');a.readOnly=true;a.select();status('Selecciona el texto y pulsa Copiar.')}
   });
   link(d,'Abrir propuesta en GitHub','Propuesta de plantilla','Pega aquí el contenido de la plantilla y explica cómo probarla.\n\n');
   review.scrollIntoView({block:'nearest'});
  },'block');
  main.append(review);
  for(const input of main.querySelectorAll('input'))input.addEventListener('input',()=>review.replaceChildren());
 }
 return {open,capture};
};
