// IMe · Bridge Mobile · GPL-3.0
// A dry walk through a validated graph. Never evaluate game scripts or wait in real time.
(() => {
 'use strict';
const tr=globalThis.BridgeLocale?.text||(s=>s);
 const LIMIT = 400;
 // Recalculate from a private copy on each answer. Changing a decision must
 // never award a second point or consume an extra cooldown in the preview.
 function begin(previous, event) {
  return {
   elapsed:previous.elapsed || 0, values:new Map(previous.values), tags:new Set(previous.tags),
   settings:new Map(previous.settings),
   until:new Map(event === 'spawn' ? [] : previous.until)
  };
 }
 function apply(player, node) {
  const {type, key, op, amount, value} = node;
  if (type === 'wait') player.elapsed += node.seconds;
  if (type === 'readSetting') {
   const next=Number(player.settings.get(node.setting));
   if(!Number.isFinite(next))throw Error(tr('Elige una configuración del paquete de comportamiento.'));
   player.values.set(key,next);
   return key + tr(' vale ') + next + '.';
  }
  if (type === 'change') {
   const before = player.values.get(key) ?? 0;
   const changed = {set:amount, add:before + amount, sub:before - amount, mul:before * amount}[op];
   const after = Math.min(1000000, Math.max(-1000000, changed));
   player.values.set(key, after);
   return key + tr(' pasa de ') + before + tr(' a ') + after + (after === changed ? '.' : tr(' (límite alcanzado).'));
  }
  if (type === 'addTag') {
   const had = player.tags.has(value);
   player.tags.add(value);
   return had ? tr('Ya tenía la etiqueta.') : tr('Etiqueta añadida.');
  }
  if (type === 'removeTag') return player.tags.delete(value) ? tr('Etiqueta eliminada.') : tr('No tenía la etiqueta.');
 }
 function decide(player, node, snapshots) {
  const {type, id, key, op, amount, value} = node;
  if (type === 'setting') {
   const actual=player.settings.get(node.setting);
   if(actual===undefined)throw Error(tr('Elige una configuración del paquete de comportamiento.'));
   const answer=node.kind==='toggle'?actual===(value==='on'):
    node.kind==='dropdown'?actual===value:
    node.kind==='multiselect'?Array.isArray(actual)&&actual.includes(value):
    {gte:actual>=amount,lte:actual<=amount,eq:actual===amount}[op];
   const display=Array.isArray(actual)?actual.join(', ')||'—':typeof actual==='boolean'?(actual?tr('Sí'):tr('No')):actual;
   return {answer,reason:node.setting+tr(' vale ')+display+'.'};
  }
  if (type === 'compare') {
   const actual = player.values.get(key) ?? 0;
   const answer = {gte:actual >= amount, lte:actual <= amount, eq:actual === amount}[op];
   return {answer, reason:key + tr(' vale ') + actual + '.'};
  }
  if (type === 'tag') {
   const answer = player.tags.has(value);
   return {answer, reason:answer ? tr('Tiene la etiqueta.') : tr('Le falta la etiqueta.')};
  }
  if (type === 'cooldown') {
   const left = (player.until.get(id) || 0) - player.elapsed;
   if (left > 0) return {answer:false, reason:tr('Recarga pendiente de ') + left + ' s.'};
   player.until.set(id, player.elapsed + node.seconds);
   return {answer:true, reason:tr('Disponible. Empieza la recarga de ') + node.seconds + ' s.'};
  }
  // The exported script snapshots the original item and block once. It
  // still checks the live player's health, posture and time after a delay.
  const snapshot = snapshots.get(type);
  if (snapshot && (snapshot.selected || snapshot.excluded.has(value))) {
   return {answer:snapshot.selected === value, reason:type === 'item'
    ? tr('Se comprueba el objeto del inicio.') : tr('Se comprueba el bloque del inicio.')};
  }
 }
 function trace(flow, answers = [], previous = null) {
  const nodes = new Map(flow.nodes.map(n => [n.id, n]));
  const functions = new Map((flow.functions || []).map(f => [f.id, f]));
  const steps = [];
  const root = flow.nodes.find(n => n.type === 'event');
  let id = root?.id;
  if (!id) throw Error(tr('Elige un evento para iniciar la prueba.'));
  const player = previous ? begin(previous, root.event) : null;
  const snapshots = new Map(['item','block'].map(k => [k,{excluded:new Set()}]));
  let loop = null, seconds = 0, decisions = 0, pending = null, actions = 0;
  function record(node, role) {
   if (steps.length >= LIMIT) throw Error(tr('El recorrido supera los 400 pasos. Reduce las repeticiones.'));
   const step = {node, role, time:player?.elapsed ?? seconds, round:loop?.round, rounds:loop?.rounds};
   steps.push(step);
   if (role === 'action') {
    actions++;
    if (player) step.reason = apply(player, node);
    if (node.type === 'wait') seconds += node.seconds;
   }
   return step;
  }
  while (id || loop) {
   if (!id) {
    if (loop.round < loop.rounds) {
     loop.round++;
     id = loop.body;
    } else {
     id = loop.next;
     loop = null;
    }
    continue;
   }
   const node = nodes.get(id);
   if (!node) throw Error(tr('Hay un enlace sin destino. Revisa las conexiones.'));
   if (MobileFlowEngine.ports(node).includes('otherwise')) {
    const auto = player && decide(player, node, snapshots);
    if (!auto && typeof answers[decisions] !== 'boolean') {
     pending = {node, round:loop?.round, rounds:loop?.rounds};
     break;
    }
    const step = record(node, 'choice');
    if (auto) Object.assign(step,auto);
    else {
     step.index = decisions;
     step.answer = answers[decisions++];
     const snapshot = player && snapshots.get(node.type);
     if (snapshot) {
      if (step.answer) snapshot.selected = node.value;
      else snapshot.excluded.add(node.value);
     }
    }
    id = step.answer ? node.next : node.otherwise;
   } else if (node.type === 'repeat') {
    if (loop || !node.body || !Number.isInteger(node.amount) || node.amount < 2 || node.amount > 10)
     throw Error(tr('Revisa el número de vueltas y las conexiones de Repetir.'));
    record(node, 'repeat');
    loop = {round:1, rounds:node.amount, body:node.body, next:node.next};
    id = node.body;
   } else if (node.type === 'call') {
    const fn = functions.get(node.key);
    if (!fn) throw Error(tr('Falta la función que debe ejecutarse.'));
    record(node, 'call').name = fn.name;
    for (const action of fn.steps) record(action, 'action').inside = true;
    id = node.next;
   } else {
    record(node, node.type === 'event' ? 'event' : 'action');
    id = node.next;
   }
  }
  const result = {steps, seconds, pending, actions, decisions};
  if (player) result.player = player;
  return result;
 }

 function render({parent, flow, describe, el, button, close, pr, settings}) {
  const page = el(parent, 'section', '', 'flowPreview');
  el(page, 'style', `
   .flowPreview{min-width:0;overflow-wrap:anywhere}
   .flowPreview .fpButtons{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
   .flowPreview .fpButtons button{flex:1;min-height:44px;text-align:center}
   .flowPreview .fpButtons button:not(.flat,.primary){border:1px solid var(--line)}
   .flowPreview .fpMode button{border-radius:0;border-bottom:2px solid var(--line);color:var(--muted)}
   .flowPreview .fpMode button[aria-pressed=true]{border-color:var(--primary);color:var(--active)}
   .flowPreview .fpButtons.fpPlay button{padding:5px 8px;font-size:14px}
   .flowPreview .fpButtons.fpPlay{margin-top:8px;align-items:stretch}
   .flowPreview .fpReason{font-weight:500;color:var(--text);display:block;margin-top:3px}
   .flowPreview .fpSummary{margin:4px 0 6px;color:var(--text)}
   .flowPreview .fpEnd{width:100%;text-align:center;min-height:44px}
   .flowPreview .fpPoint{border-left:3px solid var(--primary);padding:8px 12px;margin:0 0 8px}
   .flowPreview .fpPoint b{display:block;font-weight:500}
   .flowPreview .fpPoint .meta{font-size:14px}
   .flowPreview ol{list-style:none;padding:0;margin:8px 0}
   .flowPreview li{display:grid;grid-template-columns:48px minmax(0,1fr);gap:8px;margin-bottom:4px}
   .flowPreview li>small{align-self:start;text-align:right;padding-top:7px}
   .flowPreview li .fpPoint{padding:6px 10px;margin:0}
   .flowPreview li .fpChild{margin-left:12px}
   .flowPreview li button{margin-top:4px;min-height:44px}
  `);
  const event = flow.nodes.find(n => n.type === 'event').event;
  const calls = new Set(flow.nodes.filter(n => n.type === 'call').map(n => n.key));
  const nodes = [...flow.nodes, ...(flow.functions || []).filter(f => calls.has(f.id)).flatMap(f => f.steps)];
  const data = nodes.some(n => ['change','compare','addTag','removeTag','tag','readSetting'].includes(n.type));
  const packNodes=MobileFlowEngine.settingNodes(flow);
  const sample=new Map();
  const timers = nodes.some(n => n.type === 'cooldown');
  const repeats = nodes.some(n => n.type === 'repeat');
  const canSimulate = packNodes.length || data || timers || ['item','block'].some(type =>
   nodes.filter(n => n.type === type).length > (repeats ? 0 : 1));
  const playerHint = packNodes.length?'':data
   ? tr('Prueba sin Minecraft. Empiezas sin etiquetas y con variables en 0. Cada activación conserva los cambios.')
   : timers
    ? tr('La habilidad empieza lista. Actívala varias veces para probar la recarga sin entrar al juego.')
    : tr('Prueba sin Minecraft. El objeto y el bloque del inicio se mantienen durante cada activación.');
  let starting = packNodes.length?{}:null, activation = 1;
  const answers = [];
  const modes = [];
  if (canSimulate) {
   const row = el(page, 'div', '', 'fpButtons fpMode');
   for (const simulate of [false, true]) {
    const b = button(row, simulate ? tr('Simular jugador') : tr('Elegir ramas'), () => {
     if (simulate !== !!starting) reset(simulate);
    }, 'flat');
    modes.push(b);
   }
  }
  const hint = el(page, 'p', '');
  const controls=el(page,'div','','fpSettings');
  controls.hidden=true;
  function showSettings(list){
   if(!page.isConnected)return;
   const visited=new Set();
   el(controls,'b',tr('Configuración simulada'));
   el(controls,'p',tr('Solo para esta prueba. Los cambios no se guardan.'),'flow-tip');
   if(event==='packSettingChange')el(controls,'p',tr('API beta. Se activa una vez por jugador conectado cuando cambia la configuración elegida.'),'flow-tip');
   for(const node of packNodes){
    const id=node.setting;
    if(visited.has(id))continue;
    visited.add(id);
    const s=list.find(s=>s.name===id&&s.type===node.kind);
    if(!s||PackRules.validate([s],{pack:'BP',format:3}).some(x=>x.level==='error')){
     starting=null;
     el(controls,'p',tr('Elige otra configuración del paquete de comportamiento. ')+id,'warning');
     modes[1].disabled=true;
     continue;
    }
    const name=s.text||id;
    const update=value=>{
     sample.set(id,value);answers.length=0;renderPath(false);
    };
    const label=el(controls,'label','',s.type==='toggle'?'check':'field');
    sample.set(id,s.type==='multiselect'?[...(s.defaults||[])]:s.default);
    if(s.type==='toggle'){
     const box=el(label,'input','');box.type='checkbox';box.checked=!!s.default;
     el(label,'span',name);box.onchange=()=>update(box.checked);
    }else if(s.type==='slider'){
     const title=el(label,'span',name+' · '+s.default);
     const range=el(label,'input','');range.type='range';range.min=s.min;range.max=s.max;
     range.step=s.step||1;range.value=s.default;
     range.oninput=()=>{title.textContent=name+' · '+range.value;update(Number(range.value))};
    }else if(s.type==='dropdown'){
     el(label,'span',name);
     const select=el(label,'select','');
     for(const o of s.options||[])select.add(new Option(o.text||o.name,o.name));
     select.value=s.default;select.onchange=()=>update(select.value);
    }else{
     el(label,'span',name);
     const values=new Set(sample.get(id));
     for(const o of s.options||[]){
      const line=el(controls,'label','','check'),box=el(line,'input','');
      box.type='checkbox';box.checked=values.has(o.name);
      el(line,'span',o.text||o.name);
      box.onchange=()=>{if(box.checked)values.add(o.name);else values.delete(o.name);update([...values])};
     }
    }
   }
   renderPath(false);
  }
  const state = el(page, 'div', '');
  state.setAttribute('aria-live', 'polite');
  const path = el(page, 'div', '');
  function reset(simulate) {
   starting = simulate ? {} : null;
   activation = 1;
   answers.length = 0;
   renderPath(true);
  }
  function replay({steps, player}, pause) {
   starting = {...player, elapsed:player.elapsed + pause};
   activation++;
   // Keep the initial choices (e.g. the gem) for a one-tap retry. Once a
   // state-dependent branch can differ, request new answers for that path.
   answers.length = 0;
   for (const step of steps) if (step.role === 'choice') {
    if (step.index === undefined) break;
    answers.push(step.answer);
   }
   renderPath(true);
  }
  function point(holder, node, name) {
   const {title, detail, color} = describe(node);
   const box = el(holder, 'div', '', 'fpPoint');
   box.style.borderLeftColor = color;
   el(box, 'b', title);
   if (name || detail) el(box, 'span', name || detail, 'meta');
   return box;
  }
  function renderPath(focus) {
   state.replaceChildren();
   path.replaceChildren();
   modes.forEach((b,i) => b.setAttribute('aria-pressed', String(Boolean(i) === !!starting)));
   controls.hidden=!packNodes.length||!starting&&!modes[1]?.disabled;
   hint.textContent = starting
    ? playerHint
    : tr('Prueba sin ejecutar Minecraft. Elige Sí o No en cada condición. Las esperas se suman al instante.');
   hint.hidden=!hint.textContent;
   let result;
   try { result = trace(flow, answers, starting?{...starting,settings:sample}:null); }
   catch (err) {
    el(state, 'p', err.message, 'error');
    button(state, tr('Volver al editor'), close, 'flat');
    return;
   }
   const {steps, seconds, pending, actions, player} = result;
   const title = el(state, 'div', pending ? tr('Decisión ') + (answers.length + 1) + tr(' · ¿Se cumple?') : tr('Fin del recorrido'), 'steps');
   title.tabIndex = -1;
   if (player) el(state, 'small', tr('Activación ') + activation + ' · ' + player.elapsed + tr(' s en total'));
   if (pending) {
    if (pending.round) el(state, 'small', tr('Vuelta ') + pending.round + tr(' de ') + pending.rounds);
    point(state, pending.node);
    const row = el(state, 'div', '', 'fpButtons');
    for (const yes of [true, false]) button(row, yes ? tr('Sí') : tr('No'), () => {
     answers.push(yes);
     renderPath(true);
    }, yes ? 'primary' : '');
   } else {
    const last = steps[steps.length - 1];
    if (last?.role === 'choice' && !last.round)
     el(state, 'p', tr('La salida «') + (last.answer ? tr('Sí') : tr('No')) + tr('» termina aquí.'));
    else if (!actions) el(state, 'p', tr('Este camino termina sin acciones.'));
   }
   el(state, 'p', actions + (actions === 1 ? tr(' acción') : tr(' acciones')) + ' · ' + seconds + tr(' s de espera'),'fpSummary');
   if (player && !pending) {
    const row = el(state, 'div', '', 'fpButtons fpPlay');
    button(row, event === 'spawn' ? tr('Volver a entrar') : tr('Activar de nuevo'), () => replay(result,0), 'primary');
    const pauses = [...player.until.values()].map(t => t - player.elapsed).filter(t => t > 0);
    if (pauses.length && event !== 'spawn') {
     const pause = Math.min(...pauses);
     button(row, tr('Esperar ') + pause + tr(' s y activar'), () => replay(result,pause), '');
    } else if (pauses.length) el(state,'small',tr('Al volver a entrar se reinicia la recarga.'));
   }
   const buttons = el(state, 'div', '', 'fpButtons');
   if (answers.length || player && (!pending || activation > 1)) button(buttons, tr('Reiniciar'), () => reset(!!starting), 'flat');
   button(buttons, tr('Volver al editor'), close, 'flat');
   el(path, 'div', tr('Recorrido'), 'steps');
   if (steps.length > 6) button(path, tr('Ir al último paso'), () => end(), 'flat fpEnd');
   const list = el(path, 'ol', '');
   function end() {
    list.lastElementChild.tabIndex = -1;
    list.lastElementChild.focus({preventScroll:true});
    path.lastElementChild.scrollIntoView({block:'end'});
   }
   let round;
   for (const step of steps) {
    const row = el(list, 'li', '');
    el(row, 'small', step.time + ' s');
    const col = el(row, 'div', '');
    if (step.round && step.round !== round) el(col, 'small', tr('Vuelta ') + step.round + tr(' de ') + step.rounds);
    round = step.round;
    const box = point(col, step.node, step.name);
    if (step.inside) box.classList.add('fpChild');
    if (step.reason) {
     const decision = step.role === 'choice' ? (step.answer ? tr('Sí') : tr('No')) + ' · ' : '';
     el(box,'small',decision + step.reason,'fpReason');
    }
    if (step.index !== undefined) {
     const value = step.answer ? tr('Sí') : tr('No');
     const change = button(box, value + tr(' · Cambiar'), () => {
      answers.length = step.index;
      renderPath(true);
     }, 'flat');
     change.setAttribute('aria-label', tr('Cambiar respuesta ') + (step.index + 1) + ' · ' + value);
    }
   }
   function top() {
    title.focus({preventScroll:true});
    page.scrollIntoView({block:'start'});
   }
   if (steps.length > 6) button(path, tr('Volver arriba'), top, 'flat fpEnd');
   if (focus) top();
  }
  if(!packNodes.length)renderPath(false);
  else if(settings)showSettings(settings);
  else if(pr)CreationFiles.settings(pr).catch(()=>[]).then(showSettings);
  else showSettings([]);
 }
 globalThis.MobileFlowPreview = {render, trace};
})();
