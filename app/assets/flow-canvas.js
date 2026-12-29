// Bridge Mobile · IMe · GPL-3.0. Gesture state is separate from the saved graph.
(() => {
 'use strict';
 const W=208, H=116, MAX_ZOOM=2.5, MIN_ZOOM=0.035;
 const svgNS='http://www.w3.org/2000/svg';
 const paths={
  plus:'M12 5v14M5 12h14',minus:'M5 12h14',cancel:'M6 6l12 12M18 6 6 18',
  fit:'M9 3H3v6m12-6h6v6m0 6v6h-6m-6 0H3v-6M8 8h8v8H8Z',
  grip:'M8 5v.1M16 5v.1M8 12v.1M16 12v.1M8 19v.1M16 19v.1',
  event:'M14 2 4 14h7l-1 8 10-12h-7z',
  condition:'M12 2 2 12l10 10 10-10zM12 8v4m0 3v.1',
  repeat:'M5 11V7h14m-4-4 4 4-4 4m4 2v4H5m4-4-4 4 4 4',
  message:'M3 4h18v13H9l-6 4zM7 9h10M7 13h7',
  bar:'M2 7h20v10H2zM6 12h12',
  xp:'M12 2l2.9 6.4 7.1 1-5.1 5 1.2 7.1L12 18l-6.1 3.5 1.2-7.1-5.1-5 7.1-1z',
  effect:'M8 3h8m-6 1v6L4 19q-1 2 1 2h14q2 0 1-2l-6-9V4M8 14h8',
  sound:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6M19 6q5 6 0 12',
  particle:'M10 4c0 5-3 8-8 8 5 0 8 3 8 8 0-5 3-8 8-8-5 0-8-3-8-8zM19 2v5m-2.5-2.5h5M19 17v4m-2-2h4',
  give:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10',
  wait:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM12 7v5l4 2',
  change:'M4 7h6M7 4v6m7-3h6M4 15l5 5m0-5-5 5m10-4h6m-6 4h6',
  tag:'M3 3h9l9 9-9 9-9-9zM8 8h.1',
  call:'M4 3h6v6H4zM4 15h6v6H4zM14 8h6v8h-6zM7 9v6m0-3h7',
  action:'M6 4v16l14-8z'
 };
 function el(parent,tag,cls,text){
  const e=document.createElement(tag);
  if(cls)e.className=cls;
  if(text)e.textContent=text;
  parent.append(e);
  return e;
 }
 function vector(parent,tag,attrs){
  const v=document.createElementNS(svgNS,tag);
  for(const [k,val] of Object.entries(attrs))v.setAttribute(k,val);
  parent.append(v);
  return v;
 }
 function icon(parent,key){
  const s=vector(parent,'svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':key==='grip'?4:2,
   'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true});
  vector(s,'path',{d:paths[key]||paths.action});
  return s;
 }
 function button(parent,cls,label,key){
  const b=el(parent,'button',cls);
  b.type='button';b.setAttribute('aria-label',label);b.title=label;
  if(key)icon(b,key);
  return b;
 }
 function socketX(n,port){
  return n.outputs.length===1?W/2:n.outputs[0]===port?W/4:3*W/4;
 }
 function portName(node,port){
  if(node.type==='repeat')return port==='body'?'Repetir':'Luego';
  return port==='otherwise'?'No':'Sí';
 }
 function portColor(n,port){
  if(port==='otherwise')return 'var(--error)';
  if(port==='body'||n.outputs.includes('otherwise'))return 'var(--success)';
  return 'var(--active)';
 }
 function wireFrom(n,port){return {x:n.x+socketX(n,port),y:n.y+H}}
 function wireTo(n){return {x:n.x+W/2,y:n.y}}
 // Use an outside lane for return paths instead of running back through the nodes.
 function curve(a,b,lane){
  const dx=b.x-a.x,dy=b.y-a.y;
  if(dy>=32){
   const bend=Math.min(dy*.68,24+Math.abs(dx)*.4+dy*.12);
   return 'M'+a.x+' '+a.y+' c0 '+bend+' '+dx+' '+(dy-bend)+' '+dx+' '+dy;
  }
  const x=lane??(Math.abs(dx)>W+32?a.x+dx/2:Math.max(a.x,b.x)+W/2+28);
  const m=(a.y+b.y)/2;
  return 'M'+a.x+' '+a.y+' C'+a.x+' '+(a.y+40)+' '+x+' '+(a.y+40)+' '+x+' '+m+
   ' C'+x+' '+(b.y-40)+' '+b.x+' '+(b.y-40)+' '+b.x+' '+b.y;
 }
 const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const midpoint=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
 function mount({parent,flow,describe,ports,edit,connect,add,move,notify,view={}}){
  const board=el(parent,'div','fc-board');
  const stage=el(board,'div','fc-stage'),scene=el(stage,'div','fc-scene');
  stage.tabIndex=0;
  stage.setAttribute('role','group');
  stage.setAttribute('aria-label','Nodos. Toca un nodo para editarlo. Arrastra el fondo para desplazarte o usa dos dedos para ampliar.');
  const wires=vector(scene,'svg',{class:'fc-wires',width:1,height:1,'aria-hidden':true});
  const controls=el(board,'div','fc-tools');
  const zoomOut=button(controls,'','Alejar','minus');
  const center=button(controls,'fc-fit','Encuadrar todos','fit');
  const zoomIn=button(controls,'','Acercar','plus');
  const prompt=el(board,'div','fc-tools fc-prompt');
  prompt.hidden=true;
  const hint=el(prompt,'span');
  hint.setAttribute('role','status');
  const cut=button(prompt,'fc-cut','Desconectar');
  el(cut,'span','fc-cut-label','Desconectar');
  el(cut,'span','fc-cut-short','Quitar');
  const stop=button(prompt,'fc-cancel','Cancelar conexión','cancel');
  const nodes=new Map(),lines=[],touches=new Map();
  let width=0,height=0,disposed=false,gesture=null,selection=null,ghost=null,hover=null;
  const world=p=>({x:(p.x-view.x)/view.scale,y:(p.y-view.y)/view.scale});
  const position=e=>{
   const r=stage.getBoundingClientRect();
   return {x:e.clientX-r.left,y:e.clientY-r.top};
  };
  const camera=()=>{
   if(disposed)return;
   const {x,y,scale}=view;
   scene.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
   let step=18*scale;
   while(step<11&&step>0)step*=2;
   stage.style.backgroundSize=step+'px '+step+'px';
   stage.style.backgroundPosition=(x-step/2)+'px '+(y-step/2)+'px';
   zoomOut.disabled=scale<=MIN_ZOOM;
   zoomIn.disabled=scale>=MAX_ZOOM;
  };
  function lookAt(p,anchor,z){
   view.scale=clamp(z,MIN_ZOOM,MAX_ZOOM);
   view.x=p.x-anchor.x*view.scale;view.y=p.y-anchor.y*view.scale;
   camera();
  }
  const compact=()=>width>=320&&height<360;
  const middle=()=>compact()?{x:(width-56)/2,y:height/2}:{x:width/2,y:Math.max(0,height-48)/2};
  function zoom(factor,p=middle()){view.mode='free';lookAt(p,world(p),view.scale*factor)}
  function fit(initial=false){
   if(!width||!height||!nodes.size)return;
   view.mode=initial?'start':'fit';
   const all=[...nodes.values()];
   const left=Math.min(...all.map(n=>n.x)),right=Math.max(...all.map(n=>n.x))+W;
   const top=Math.min(...all.map(n=>n.y)),bottom=Math.max(...all.map(n=>n.y))+H;
   const scale=Math.min(1.12,(2*middle().x-32)/(right-left),(2*middle().y-40)/(bottom-top));
   if(initial&&scale<.63){
    // Keep large graphs readable on first open, with the event in view.
    const start=all.find(n=>n.type==='event')||all[0];
    const z=clamp((2*middle().x-32)/W,.65,1);
    lookAt({x:middle().x,y:22},{x:start.x+W/2,y:start.y},z);
   }else lookAt(middle(),{x:(left+right)/2,y:(top+bottom)/2},scale);
  }
  function focus(id){
   const n=nodes.get(id);
   if(!n||!width||!height)return;
   view.mode='free';
   lookAt(middle(),{x:n.x+W/2,y:n.y+H/2},Math.min((2*middle().x-28)/W,Math.max(1,view.scale)));
  }
  function resize(){
   const w=stage.clientWidth,h=stage.clientHeight;
   if(!w||!h||disposed)return;
   width=width||view.width||w;height=height||view.height||h;
   const prior=middle();
   width=view.width=w;height=view.height=h;
   board.classList.toggle('fc-compact',compact());
   if(view.mode==='start'||![view.x,view.y,view.scale].every(Number.isFinite)||view.scale<=0){fit(true);return}
   if(view.mode==='fit'){fit();return}
   view.x+=middle().x-prior.x;view.y+=middle().y-prior.y;
   camera();
  }
  function place(n){
   n.box.style.transform='translate('+n.x+'px,'+n.y+'px)';
  }
  function renderLine(line){
   const {from,to,port,path}=line;
   const a=wireFrom(from,port),b=wireTo(to);
   let lane;
   if(b.y-a.y<32){
    const left=Math.min(from.x,to.x)-24,right=Math.max(from.x,to.x)+W+24;
    lane=Math.abs(b.x-a.x)>W+32?(from.x+to.x+W)/2:(a.x+b.x-left*2<right*2-a.x-b.x?left:right);
   }
   path.setAttribute('d',curve(a,b,lane)+' m-5 -15 l5 6 5 -6');
  }
  function relocate(n,x,y){
   n.x=x;n.y=y;place(n);
   for(const line of lines)if(line.from===n||line.to===n)renderLine(line);
  }
  function makeNode(model){
   const {id,type,x,y}=model;
   const outputs=ports(model);
   const desc=describe(model);
   const title=desc.title||'Nodo',detail=desc.detail||'';
   const box=el(scene,'div','fc-node');
   box.dataset.node=id;box.classList.toggle('fc-repeat',type==='repeat');box.style.setProperty('--node-color',desc.color||'var(--active)');
   box.setAttribute('role','group');box.setAttribute('aria-label',title);
   const n={id,type,x,y,outputs,box,model,sockets:{}};
   nodes.set(id,n);
   const body=button(box,'fc-edit','Editar '+title+(detail?' · '+detail:''));
   body.dataset.action='edit';
   const head=el(body,'span','fc-head');
   icon(head,type==='repeat'?'repeat':outputs.length===2?'condition':
    type==='addTag'||type==='removeTag'?'tag':type);
   el(head,'span','fc-title',title);
   icon(head,'grip').classList.add('fc-grip');
   if(detail)el(body,'span','fc-detail',detail);
   if(type!=='event'){
    const input=button(box,'fc-input fc-socket','Entrada de '+title);
    input.style.setProperty('--port','var(--active)');
    input.dataset.action='input';n.input=input;
   }
   const row=el(box,'div','fc-row');
   for(const port of outputs){
    const slot=el(row,'div','fc-port');
    slot.style.setProperty('--port',portColor(n,port));
    const linked=!!model[port];
    const caption=outputs.length===1?(linked?'Continuar':'Conectar'):portName(n,port);
    const output=button(slot,'fc-output fc-socket','Salida '+caption+' de '+title);
    output.classList.toggle('fc-used',linked);output.textContent=caption;
    output.dataset.port=port;output.dataset.action='output';n.sockets[port]=output;
    if(!linked){
     const insert=button(slot,'fc-add','Añadir después de '+title+(outputs.length>1?' · '+caption:''),'plus');
     insert.dataset.action='add';insert.dataset.port=port;
    }
   }
   place(n);
  }
  function select(s){
   selection=s;
   stage.classList.toggle('fc-linking',!!s);prompt.hidden=!s;controls.hidden=!!s;
   hint.textContent=s?(s.port?'Toca el destino':'Toca una salida'):'';
   cut.hidden=!s?.port||!s.node.model[s.port];
   for(const n of nodes.values()){
    n.box.classList.toggle('fc-marked',s?.node===n);
    n.box.classList.toggle('fc-candidate',!!s&&n!==s.node&&(!s.port||!!n.input));
    if(n.input)n.input.setAttribute('aria-pressed',String(s?.node===n&&!s.port));
    for(const [p,b] of Object.entries(n.sockets))b.setAttribute('aria-pressed',String(s?.node===n&&s.port===p));
   }
  }
  function cancel(){
   if(!selection)return false;
   select(null);return true;
  }
  function attach(from,port,to){
   if(from===to||to&&!to.input){notify('Elige otro nodo como destino.');return}
   select(null);
   if(from.model[port]===to?.id)return;
   // A rejected change may restore a new copy of the graph from undo history.
   connect(from.id,port,to?.id??null);refresh();
  }
  function action(n,kind,port){
   if(!n){cancel();return}
   if(selection){
    const prev=selection;
    if(prev.node===n&&prev.port===port&&kind!=='edit'){cancel();return}
    if(prev.port&&prev.node!==n&&n.input&&(kind==='input'||kind==='edit')){attach(prev.node,prev.port,n);return}
    if(!prev.port&&prev.node!==n&&(kind==='output'||kind==='edit')){
     const output=port||(n.outputs.length===1?n.outputs[0]:null);
     if(output)attach(n,output,prev.node);
     else notify('Elige la salida que quieres conectar.');
     return;
    }
   }
   if(kind==='output'||kind==='input'){select({node:n,port});return}
   cancel();
   if(kind==='edit')edit(n.id);
   if(kind==='add')add(n.id,port);
  }
  function target(e){
   const box=e.target.closest('.fc-node'),btn=e.target.closest('button');
   return {node:nodes.get(box?.dataset.node),kind:btn?.dataset.action,port:btn?.dataset.port};
  }
  function detect(pos,g){
   // Pointer capture keeps drags alive over empty space, including in a shadow root.
   const p=world(pos);
   return [...nodes.values()].reverse().find(n=>n!==g.node&&(!g.port||!!n.input)&&
    p.x>=n.x-5&&p.x<=n.x+W+5&&p.y>=n.y-17&&p.y<=n.y+H+12);
  }
  function nearestOutput(n,pos){
   return n.outputs[world(pos).x<n.x+W/2?0:n.outputs.length-1];
  }
  function preview(g,pos){
   if(!ghost){
    board.classList.add('fc-wiring');
    ghost=vector(wires,'path',{class:'fc-preview'});
   }
   const n=detect(pos,g);
   if(n!==hover){
    hover?.box.classList.remove('fc-hovered');n?.box.classList.add('fc-hovered');hover=n;
   }
   const a=g.port?wireFrom(g.node,g.port):n?wireFrom(n,nearestOutput(n,pos)):world(pos);
   const b=g.port?(n?wireTo(n):world(pos)):wireTo(g.node);
   ghost.setAttribute('d',curve(a,b));
  }
  // Reveal offscreen nodes without letting go of a wire. Stop once the
  // destination is visible, keeping it under the finger for release.
  let frame=0;
  function edgePan(g,p){
   if(frame)cancelAnimationFrame(frame);
   frame=0;
   const speed=d=>clamp((24-d)/24,0,1);
   const dx=speed(p.x)-speed(width-p.x),dy=speed(p.y)-speed(height-p.y);
   if(!dx&&!dy)return;
   const eligible=[...nodes.values()].filter(n=>n!==g.node&&(!g.port||!!n.input));
   if(!eligible.length)return;
   const edge=(axis,d,span)=>d>0?Math.min(...eligible.map(n=>n[axis])):Math.max(...eligible.map(n=>n[axis]))+span;
   const endX=edge('x',dx,W),endY=edge('y',dy,H);
   const step=(amount,d,axis,span,size,end)=>{
    if(!d)return 0;
    const limit=hover?hover[axis]+(d>0?0:span):end;
    const pos=view[axis]+limit*view.scale;
    const hidden=d>0?-pos:pos-size;
    return Math.sign(d)*Math.min(Math.abs(amount*d),Math.max(0,hidden));
   };
   let previous=performance.now();
   const tick=now=>{
    frame=0;
    if(disposed||!stage.isConnected||gesture!==g||g.mode!=='wire')return;
    const amount=clamp(now-previous,0,34)*.32*Math.min(1,view.scale);
    previous=now;
    const x=step(amount,dx,'x',W,width,endX);
    const y=step(amount,dy,'y',H,height,endY);
    if(amount&&!x&&!y)return;
    view.mode='free';view.x+=x;view.y+=y;
    camera();preview(g,p);
    frame=requestAnimationFrame(tick);
   };
   frame=requestAnimationFrame(tick);
  }
  function clearDrag(){
   if(frame)cancelAnimationFrame(frame);
   frame=0;board.classList.remove('fc-wiring');
   ghost?.remove();ghost=null;hover?.box.classList.remove('fc-hovered');hover=null;
   if(gesture?.mode==='move'){
    const n=gesture.node;
    n.box.classList.remove('fc-dragging');
    relocate(n,n.model.x,n.model.y);
   }
   gesture=null;
  }
  function resetPointers(){
   clearDrag();touches.clear();
  }
  function refresh(){
   if(disposed)return;
   resetPointers();nodes.clear();lines.length=0;
   wires.replaceChildren();scene.replaceChildren(wires);
   flow.nodes.forEach(makeNode);
   for(const from of nodes.values())for(const port of from.outputs){
    const to=nodes.get(from.model[port]);
    if(!to?.input)continue;
    to.input.classList.add('fc-used');
    const path=vector(wires,'path',{stroke:portColor(from,port)});
    const line={from,port,to,path};lines.push(line);renderLine(line);
   }
   select(null);
  }
  function startPinch(){
   clearDrag();
   const [p,q]=touches.values();
   view.mode='free';gesture={mode:'pinch',anchor:world(midpoint(p,q)),dist:Math.max(distance(p,q),1),scale:view.scale};
  }
  stage.onpointerdown=e=>{
   if(e.button!==0||disposed)return;
   e.preventDefault();
   const p=position(e);
   stage.setPointerCapture(e.pointerId);
   touches.set(e.pointerId,p);
   if(touches.size>1){startPinch();return}
   const t=target(e);
   gesture={...t,mode:'tap',start:p,anchor:world(p),x:t.node?.x,y:t.node?.y};
  };
  stage.onpointermove=e=>{
   if(!touches.has(e.pointerId)||!gesture)return;
   const p=position(e);touches.set(e.pointerId,p);
   const g=gesture;
   if(g.mode==='pinch'){
    const [a,b]=touches.values();
    lookAt(midpoint(a,b),g.anchor,g.scale*distance(a,b)/g.dist);
    return;
   }
   if(g.mode==='tap'){
    if(distance(g.start,p)<6)return;
    if(g.kind==='output'||g.kind==='input'){
     select({node:g.node,port:g.port});g.mode='wire';
    }else if(g.kind==='edit'&&!selection){
     g.mode='move';g.node.box.classList.add('fc-dragging');
    }else g.mode='pan';
   }
   if(g.mode==='move'||g.mode==='pan')view.mode='free';
   if(g.mode==='move')relocate(g.node,Math.round(g.x+(p.x-g.start.x)/view.scale),Math.round(g.y+(p.y-g.start.y)/view.scale));
   if(g.mode==='pan')lookAt(p,g.anchor,view.scale);
   if(g.mode==='wire'){preview(g,p);edgePan(g,p)}
  };
  stage.onpointerup=e=>{
   if(!touches.delete(e.pointerId)||!gesture)return;
   if(touches.size>1){startPinch();return}
   if(touches.size){
    const [p]=touches.values();
    gesture={mode:'pan',anchor:world(p)};
    return;
   }
   const g=gesture,pos=position(e),n=g.node,x=n?.x,y=n?.y;
   clearDrag();
   if(g.mode==='tap')action(n,g.kind,g.port);
   if(g.mode==='move'&&(n.model.x!==x||n.model.y!==y)){
    if(move(n.id,x,y)!==false&&!disposed)relocate(n,x,y);
   }
   if(g.mode==='wire'){
    const dest=detect(pos,g);
    if(!dest)return;
    if(g.port)attach(n,g.port,dest);
    else attach(dest,nearestOutput(dest,pos),n);
   }
  };
  stage.onpointercancel=stage.onlostpointercapture=e=>{
   if(touches.has(e.pointerId))resetPointers();
  };
  // A WebView may synthesize a zero-count click after a tap on a scaled node.
  // Keep it away from a panel that has just opened under the finger.
  stage.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
  stage.onclick=e=>{
   // Keyboard and assistive activation have no preceding pointer event.
   if(e.detail===0&&!e.pointerType&&!e.sourceCapabilities?.firesTouchEvents){
    const {node,kind,port}=target(e);
    action(node,kind,port);
   }
  };
  stage.onfocusin=e=>{
   const {node}=target(e);
   if(!node)return;
   const x=view.x+node.x*view.scale,y=view.y+node.y*view.scale;
   if(x<0||y<16||x+W*view.scale>middle().x*2||y+H*view.scale>middle().y*2)focus(node.id);
  };
  stage.onwheel=e=>{
   e.preventDefault();e.stopPropagation();
   if(!gesture)zoom(Math.exp(clamp(-e.deltaY*.002,-.45,.45)),position(e));
  };
  board.onkeydown=e=>{
   if(e.key==='Escape'&&cancel()){e.preventDefault();e.stopPropagation();return}
   if(e.ctrlKey||e.altKey||e.metaKey||gesture)return;
   if(e.key.startsWith('Arrow'))view.mode='free';
   switch(e.key){
    case '+':case '=':zoom(1.2);break;
    case '-':zoom(1/1.2);break;
    case '0':fit();break;
    case 'ArrowUp':view.y+=32;camera();break;
    case 'ArrowDown':view.y-=32;camera();break;
    case 'ArrowLeft':view.x+=32;camera();break;
    case 'ArrowRight':view.x-=32;camera();break;
    default:return;
   }
   e.preventDefault();e.stopPropagation();
  };
  stop.onclick=cancel;
  cut.onclick=()=>{if(selection?.port)attach(selection.node,selection.port,null)};
  zoomIn.onclick=()=>zoom(1.25);zoomOut.onclick=()=>zoom(.8);center.onclick=()=>fit();
  refresh();resize();
  const observer=new ResizeObserver(resize);
  observer.observe(stage);
  return {
   fit:()=>fit(),focus,refresh,cancel,
   destroy(){
    disposed=true;observer.disconnect();resetPointers();board.remove();
   }
  };
 }
 globalThis.MobileFlowCanvas={mount};
})();
