// IMe · Bridge Mobile · GPL-3.0
// Bedrock crafting table recipes. See Microsoft Learn, recipe_shaped and recipe_shapeless.
(() => {
'use strict';
const tr=globalThis.BridgeLocale?.text||(s=>s);
const vanilla = new Map([
 ['iron_ingot',tr('Lingote de hierro'),'c4d3e3'],['amethyst_shard',tr('Fragmento de amatista'),'b69cf3'],
 ['gold_ingot',tr('Lingote de oro'),'f8cd45'],['diamond',tr('Diamante'),'4ee3dd'],
 ['emerald',tr('Esmeralda'),'52d590'],['copper_ingot',tr('Lingote de cobre'),'ee956c'],
 ['redstone',tr('Polvo de redstone'),'f35f61'],['stick',tr('Palo'),'bc845d'],
 ['oak_log',tr('Tronco de roble'),'916b4b'],['oak_planks',tr('Tablas de roble'),'dbb882'],
 ['stone',tr('Piedra'),'9daeba'],['cobblestone',tr('Roca'),'87959c'],
 ['sand',tr('Arena'),'e7d79d'],['glass',tr('Vidrio'),'bcebf9'],
 ['coal',tr('Carbón'),'718097'],['charcoal',tr('Carbón vegetal'),'7f7574'],
 ['leather',tr('Cuero'),'c07a46'],['feather',tr('Pluma'),'e3f4fa'],
 ['string',tr('Hilo'),'d4e8f5'],['flint',tr('Sílex'),'7e8aa5'],
 ['paper',tr('Papel'),'dce8e9'],['book',tr('Libro'),'b68163'],
 ['gunpowder',tr('Pólvora'),'8c8b8e'],['glowstone_dust',tr('Polvo de piedra luminosa'),'ffd260'],
 ['blaze_powder',tr('Polvo de blaze'),'f49c31'],['ender_pearl',tr('Perla de Ender'),'4fbaa6',16],
 ['lapis_lazuli',tr('Lapislázuli'),'5b8dfb'],['quartz',tr('Cuarzo del Nether'),'faf1e3'],
 ['obsidian',tr('Obsidiana'),'8272b1'],['netherite_ingot',tr('Lingote de netherita'),'93879c'],
 ['clay_ball',tr('Bola de arcilla'),'b7c7e4'],['slime_ball',tr('Bola de slime'),'86db6f'],
 ['honeycomb',tr('Panal de abeja'),'f2a347'],['bone',tr('Hueso'),'eeefdd'],
 ['apple',tr('Manzana'),'eb6862'],['golden_apple',tr('Manzana dorada'),'f4cd5d'],
 ['sugar',tr('Azúcar'),'e3e7eb'],['wheat',tr('Trigo'),'dac95e'],
 ['bread',tr('Pan'),'dda960'],['carrot',tr('Zanahoria'),'ff9841'],
 ['torch',tr('Antorcha'),'fee591'],['chest',tr('Cofre'),'d99846']
].map(([slug,name,color,stack=64])=>['minecraft:'+slug,{name,color:'#'+color,stack}]));
const customId = /^(?!minecraft:)[a-z][a-z0-9_]{0,47}:[a-z][a-z0-9_]{0,47}$/;
const iron='minecraft:iron_ingot', crystal='minecraft:amethyst_shard';
function materials(pr){
 const result=new Map();
 for(const r of CreationFiles.records(pr)){
  if(!['item','block'].includes(r?.kind))continue;
  const src=r.options, id=src?.namespace+':'+src?.slug;
  if(typeof src?.namespace!=='string'||typeof src.slug!=='string'||!customId.test(id)||typeof src.name!=='string'||!src.name.trim())continue;
  const stack=r.kind==='item'?src.stack:64;
  if(!Number.isInteger(stack)||stack<1||stack>64)continue;
  result.set(id,{name:src.name,stack,kind:r.kind,slug:src.slug,art:src.art,color:r.kind==='item'?'var(--active)':'var(--success)'});
 }
 return result;
}
function defaults(pr){
 const custom=materials(pr);
 const result=custom.keys().next().value||'minecraft:emerald';
 return {mode:'shaped',grid:[null,iron,null,iron,crystal,iron,null,iron,null],result,count:1,
  labels:custom.has(result)?{[result]:custom.get(result).name}:{}};
}
function label(o,id){
 return vanilla.get(id)?.name||o.labels?.[id]||id;
}
function totals(grid){
 const counts=new Map();
 for(const id of grid)if(id)counts.set(id,(counts.get(id)||0)+1);
 return counts;
}
function summary(o){
 const n=o.grid.filter(Boolean).length;
 if(!n)return tr('Añade ingredientes a la mesa.');
 return (o.mode==='shaped'?tr('Con patrón'):tr('Sin patrón'))+' · '+n+(n===1?tr(' casilla'):tr(' casillas'))+
  ' → '+o.count+' × '+label(o,o.result);
}
function checkInputs(o){
 if(!['shaped','shapeless'].includes(o.mode))throw Error(tr('Elige si importa la posición de los ingredientes.'));
 if(!Array.isArray(o.grid)||o.grid.length!==9)throw Error(tr('Usa la mesa de tres filas y tres columnas.'));
 const valid=id=>typeof id==='string'&&(vanilla.has(id)||customId.test(id));
 for(const id of o.grid)if(id!==null&&!valid(id))throw Error(tr('Elige un ingrediente de la lista en cada casilla ocupada.'));
 if(!o.grid.some(Boolean))throw Error(tr('Toca una casilla para añadir el primer ingrediente.'));
 if(!valid(o.result))throw Error(tr('Elige el objeto o bloque que quieres fabricar.'));
 const max=vanilla.get(o.result)?.stack||64;
 if(!Number.isInteger(o.count)||o.count<1||o.count>max)throw Error(tr('Elige una cantidad entre 1 y ')+max+'.');
}
function build(o){
 if(typeof o.id!=='string'||!customId.test(o.id))throw Error(tr('Elige otro nombre para la receta.'));
 checkInputs(o);
 const counts=totals(o.grid);
 const recipe={description:{identifier:o.id},tags:['crafting_table']};
 if(o.mode==='shaped'){
  // Empty margins can move on the crafting table. Internal gaps must be kept.
  const letters=new Map([...counts.keys()].map((id,i)=>[id,'ABCDEFGHI'[i]]));
  const used=o.grid.flatMap((id,i)=>id?[i]:[]);
  const columns=used.map(i=>i%3), left=Math.min(...columns), right=Math.max(...columns);
  recipe.pattern=[];
  for(let row=Math.floor(used[0]/3);row<=Math.floor(used[used.length-1]/3);row++){
   recipe.pattern.push(o.grid.slice(row*3+left,row*3+right+1).map(id=>letters.get(id)||' ').join(''));
  }
  recipe.key=Object.fromEntries([...letters].map(([item,letter])=>[letter,{item}]));
 }else{
  recipe.ingredients=[...counts].map(([item,count])=>({item,count}));
 }
 recipe.unlock=[{item:counts.keys().next().value}];
 recipe.result={item:o.result,count:o.count};
 return {format_version:'1.20.10',['minecraft:recipe_'+o.mode]:recipe};
}
async function validateProject(pr,o){
 checkInputs(o);
 const custom=materials(pr);
 for(const id of new Set([...o.grid,o.result])){
  if(!id||vanilla.has(id))continue;
  const r=custom.get(id);
  const missing=tr('No encuentro «')+(r?.name||label(o,id))+tr('» en este proyecto. Selecciona otro material o vuelve a crearlo en el taller.');
  if(!r)throw Error(missing);
  let doc;
  const path=CreationFiles.root(pr,'BP')+'/'+r.kind+'s/'+r.slug+'.json';
  try{doc=(await pr.fileSystem.readJSON(path))['minecraft:'+r.kind]}catch{throw Error(missing)}
  if(doc?.description?.identifier!==id)throw Error(missing);
  if(id===o.result){
   const max=r.kind==='item'?(doc.components?.['minecraft:max_stack_size']??64):64;
   if(!Number.isInteger(max)||max<1||max>64)throw Error(tr('Revisa el tamaño de pila del objeto que vas a fabricar.'));
   if(o.count>max)throw Error(tr('Reduce la cantidad de «')+r.name+tr('» a ')+max+tr(' como máximo.'));
  }
 }
}
function render({main,el,button,pr,o,redraw}){
 const choices=new Map([...materials(pr),...vanilla]);
 const area=el(main,'section','','craft');
 const style=el(area,'style','');
 style.textContent=`
.craft{margin:16px 0;color:var(--text);font-family:inherit}
.craft>b{display:block;font-size:18px;line-height:1.3;font-weight:400;margin:16px 0 8px}
.craft .slim,.craft .craftSum{margin:8px 0;color:var(--muted);font:inherit;font-size:14px;line-height:1.5;overflow-wrap:anywhere}
.craft .craftRow{display:flex;gap:8px;align-items:center;margin:8px 0}
.craft .craftRow>*{min-width:0}
.craft button,.craft select,.craft input{color:var(--text);background:var(--surface);font-family:inherit;border-radius:4px;min-height:44px;border:0;text-transform:none;letter-spacing:normal}
.craft button:focus-visible,.craft select:focus-visible,.craft input:focus-visible{outline:2px solid var(--active);outline-offset:2px}
.craft button:active:not([aria-disabled=true]){box-shadow:inset 0 0 0 2px var(--primary)}
.craft .craftRow button{font-size:14px;text-align:center;padding:8px;color:var(--active);background:transparent;font-weight:500}
.craft .craftRow button[aria-disabled=true]{color:var(--muted);opacity:.55}
.craft .craftRow button[aria-pressed]{background:var(--surface);color:var(--text);font-weight:400}
.craft .craftRow button[aria-pressed=true]{box-shadow:inset 0 0 0 2px var(--primary);color:var(--active);font-weight:500}
.craft .craftRow button.craftPick{display:flex;flex:1;align-items:center;gap:8px;background:var(--surface);color:var(--text);text-align:left;overflow-wrap:anywhere;padding:8px 16px;font-size:16px;font-weight:400}
.craftPick span{flex:1;min-width:0}
.craftPick::after{content:'';border:5px solid transparent;border-top-color:var(--muted);margin-top:5px}
.craft .craftRow .craftStep{min-width:44px;font-size:22px;line-height:1}
.craft .craftQty{width:56px;margin:0;padding:8px;font-size:16px}
.craft .craftLabel{flex:1;font-size:14px;font-weight:400}
.craftGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-width:360px;margin:8px auto}
.craftGrid button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;height:72px;padding:4px;text-align:center;line-height:1.2;font-size:12px;font-weight:400}
.craftGrid .empty{font-size:24px;color:var(--muted);border:1px dashed var(--line);background:var(--bg)}
.craftGrid span{max-width:100%;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.craftThumb{display:block;width:26px;height:26px;flex:none}
.craftMark{display:block;flex:none;width:20px;height:20px;position:relative;background:currentColor;clip-path:polygon(21% 10%,79% 10%,100% 41%,50% 100%,0 41%)}
.craftMark::after{content:'';position:absolute;inset:0;background:var(--surface);clip-path:polygon(0 35%,100% 35%,100% 45%,0 45%)}
.craftMark.cube{clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)}
.craftMark.cube::after{clip-path:polygon(0 21%,50% 46%,100% 21%,100% 31%,55% 54%,55% 100%,45% 100%,45% 54%,0 31%)}
.craft .craftTab{flex:1}
.craft .craftChooser{background:var(--surface);padding:8px;border-radius:4px;margin:8px 0;border:1px solid var(--line)}
.craft .craftChooser .craftRow{margin:0 0 8px}
.craft .craftChooser input{font-size:16px;background:var(--bg);padding:8px;margin:0 0 8px}
.craftList{overflow:auto;max-height:min(35vh,240px);overscroll-behavior:contain;padding:4px}
.craftList button{display:flex;align-items:center;gap:8px;margin:0;width:100%;padding:8px;font-size:14px;font-weight:400;overflow-wrap:anywhere;text-align:left}
.craftList button>div{flex:1;min-width:0}
.craftList small,.craft .craftPick .meta{display:block;font-family:inherit;font-size:13px;line-height:1.5;font-weight:400;letter-spacing:0;color:var(--muted)}
.craftList>small{padding:8px}
.craftList button>small{color:var(--success)}
.craft .craftSum{color:var(--text);padding:8px 0;border-top:1px solid var(--line)}
`;
 let brush=o.grid.find(x=>x&&choices.has(x))||iron;
 const history=[];
 const materialName=id=>choices.get(id)?.name||label(o,id);
 const row=parent=>el(parent,'div','','craftRow');
 const action=(parent,text,fn,cls='')=>button(parent,text,fn,cls);
 const mark=(parent,id)=>{
  const item=choices.get(id);
  if(item?.art){
   const thumb=el(parent,'i','','craftThumb');
   thumb.setAttribute('aria-hidden','true');
   MobileArt.preview(thumb,item);
   if(thumb.firstChild)return;
   thumb.remove();
  }
  const icon=el(parent,'i','','craftMark'+(item?.kind==='block'?' cube':''));
  icon.setAttribute('aria-hidden','true');
  icon.style.color=item?.color||'var(--error)';
 };
 function updateLabels(){
  o.labels=Object.fromEntries([...new Set([o.result,...o.grid])].filter(id=>id&&!vanilla.has(id)).map(id=>[id,materialName(id)]));
 }
 function picker(parent,title,current,choose){
  const box=row(parent);
  const trigger=action(box,'',()=>{
   if(!panel.hidden){panel.hidden=true;return}
   for(const other of area.querySelectorAll('.craftChooser'))other.hidden=true;
   panel.hidden=false;
   panel.replaceChildren();
   const top=row(panel);
   el(top,'b',title,'craftLabel');
   action(top,tr('Cerrar lista'),()=>{panel.hidden=true;trigger.focus()});
   const search=el(panel,'input','');
   search.type='search';search.placeholder=tr('Busca por nombre o por ID');
   search.setAttribute('aria-label',tr('Buscar material'));
   const list=el(panel,'div','','craftList');
   const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
   function filter(){
    list.replaceChildren();list.scrollTop=0;
    let last='';
    for(const [id,r] of choices){
     if(!normalize(r.name+' '+id).includes(normalize(search.value)))continue;
     const heading=r.kind?tr('Mis creaciones'):tr('Minecraft');
     if(last!==heading)el(list,'small',last=heading);
     const b=action(list,'',()=>{
      panel.hidden=true;choose(id);trigger.focus({preventScroll:true});
      trigger.scrollIntoView({block:'nearest'});
     });
     b.setAttribute('aria-label',tr('Elegir ')+r.name);
     mark(b,id);const txt=el(b,'div',r.name);
     if(r.kind)el(txt,'small',id);
     if(id===current())el(b,'small',tr('Actual'));
    }
    if(!last)el(list,'p',tr('No hay coincidencias. Prueba con «hierro» o el nombre de un objeto que hayas creado.'));
   }
   search.oninput=filter;filter();
   panel.scrollIntoView({block:'nearest'});
  },'craftPick');
  trigger.setAttribute('aria-label',title);
  const panel=el(parent,'div','','craftChooser');panel.hidden=true;
  return ()=>{
   trigger.replaceChildren();
   const id=current();
   mark(trigger,id);
   const text=el(trigger,'span',materialName(id));
   el(text,'small',title,'meta');
  };
 }
 el(area,'b',tr('1. ¿Qué quieres fabricar?'));
 const showResult=picker(area,tr('Cambiar resultado'),()=>o.result,id=>{
  o.result=id;o.count=Math.min(o.count,choices.get(id).stack);refresh();
 });
 const amount=row(area);
 const title=el(amount,'label',tr('Cantidad'),'craftLabel');
 title.htmlFor='craft-quantity';
 const less=action(amount,'−',()=>step(-1),'craftStep');
 less.setAttribute('aria-label',tr('Reducir cantidad'));
 const qty=el(amount,'select','','craftQty');qty.id=title.htmlFor;
 qty.setAttribute('aria-label',tr('Cantidad resultante'));
 qty.onchange=()=>{o.count=Number(qty.value);refresh()};
 const more=action(amount,'+',()=>step(1),'craftStep');
 more.setAttribute('aria-label',tr('Aumentar cantidad'));
 function step(delta){
  const count=Math.max(1,Math.min(o.count+delta,choices.get(o.result)?.stack||64));
  if(o.count!==count){o.count=count;refresh()}
 }
 el(area,'b',tr('2. Coloca los ingredientes'));
 const controls=row(area);
 const modes=['shaped','shapeless'].map((mode,i)=>action(controls,i?tr('Sin patrón'):tr('Con patrón'),()=>{o.mode=mode;refresh()},'craftTab'));
 const hint=el(area,'p','','slim');
 const showBrush=picker(area,tr('Cambiar ingrediente'),()=>brush,id=>{brush=id;refresh()});
 el(area,'p',tr('Toca una casilla para colocar el ingrediente. Toca el mismo material otra vez para quitarlo.'),'slim');
 const grid=el(area,'div','','craftGrid');
 grid.setAttribute('role','group');grid.setAttribute('aria-label',tr('Mesa de trabajo'));
 const cells=o.grid.map((_,i)=>action(grid,'',()=>{
  saveGrid();o.grid[i]=o.grid[i]===brush?null:brush;refresh();
 }));
 const tools=row(area);
 const undo=action(tools,tr('Deshacer'),()=>{if(history.length){o.grid=history.pop();refresh()}},'craftTab');
 action(tools,tr('Vaciar mesa'),()=>{if(o.grid.some(Boolean)){saveGrid();o.grid.fill(null);refresh()}},'craftTab');
 const balance=el(area,'div','','craftSum');
 balance.setAttribute('aria-live','polite');
 function saveGrid(){
  history.push([...o.grid]);
  if(history.length>30)history.shift();
 }
 function refresh(){
  updateLabels();showResult();showBrush();
  const max=choices.get(o.result)?.stack||64;
  if(qty.options.length!==max){
   qty.replaceChildren();
   for(let i=1;i<=max;i++)qty.add(new Option(i,i));
  }
  qty.value=String(o.count);
  title.textContent=tr('Cantidad · máx. ')+max;
  less.setAttribute('aria-disabled',String(o.count<=1));
  more.setAttribute('aria-disabled',String(o.count>=max));
  undo.setAttribute('aria-disabled',String(!history.length));
  modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(o.mode===(i?'shapeless':'shaped'))));
  hint.textContent=o.mode==='shaped'?tr('En la mesa de trabajo, conserva la forma del dibujo.'):tr('En la mesa de trabajo, coloca los ingredientes en cualquier orden.');
  cells.forEach((b,i)=>{
   const id=o.grid[i];b.replaceChildren();b.className=id?'':'empty';
   if(id){mark(b,id);el(b,'span',materialName(id))}else b.textContent='+';
   b.setAttribute('aria-label',tr('Casilla ')+(i+1)+' · '+(id?materialName(id):tr('Vacía')));
  });
  balance.textContent=o.grid.some(Boolean)?[...totals(o.grid)].map(([id,n])=>n+' × '+materialName(id)).join(' + ')+' → '+o.count+' × '+materialName(o.result):tr('La mesa está vacía. Añade al menos un ingrediente.');
  redraw();
 }
 refresh();
}
globalThis.MobileRecipes={vanilla,build,render,summary,defaults,validateProject};
})();
