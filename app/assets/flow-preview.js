// IMe · Bridge Mobile · GPL-3.0
// A dry walk through a validated graph. Never evaluate game scripts or wait in real time.
(() => {
 'use strict';
 const LIMIT = 400;
 function trace(flow, answers = []) {
  const nodes = new Map(flow.nodes.map(n => [n.id, n]));
  const functions = new Map((flow.functions || []).map(f => [f.id, f]));
  const steps = [];
  let id = flow.nodes.find(n => n.type === 'event')?.id;
  if (!id) throw Error('Elige un evento para iniciar la prueba.');
  let loop = null, seconds = 0, decisions = 0, pending = null, actions = 0;
  function record(node, role) {
   if (steps.length >= LIMIT) throw Error('El recorrido supera los 400 pasos. Reduce las repeticiones.');
   const step = {node, role, time:seconds, round:loop?.round, rounds:loop?.rounds};
   steps.push(step);
   if (role === 'action') {
    actions++;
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
   if (!node) throw Error('Hay un enlace sin destino. Revisa las conexiones.');
   if (MobileFlowEngine.ports(node).includes('otherwise')) {
    if (typeof answers[decisions] !== 'boolean') {
     pending = {node, round:loop?.round, rounds:loop?.rounds};
     break;
    }
    const step = record(node, 'choice');
    step.index = decisions;
    step.answer = answers[decisions++];
    id = step.answer ? node.next : node.otherwise;
   } else if (node.type === 'repeat') {
    if (loop || !node.body || !Number.isInteger(node.amount) || node.amount < 2 || node.amount > 10)
     throw Error('Revisa el número de vueltas y las conexiones de Repetir.');
    record(node, 'repeat');
    loop = {round:1, rounds:node.amount, body:node.body, next:node.next};
    id = node.body;
   } else if (node.type === 'call') {
    const fn = functions.get(node.key);
    if (!fn) throw Error('Falta la función que debe ejecutarse.');
    record(node, 'call').name = fn.name;
    for (const action of fn.steps) record(action, 'action').inside = true;
    id = node.next;
   } else {
    record(node, node.type === 'event' ? 'event' : 'action');
    id = node.next;
   }
  }
  return {steps, seconds, pending, actions, decisions};
 }

 function render({parent, flow, describe, el, button, close}) {
  const page = el(parent, 'section', '', 'flowPreview');
  el(page, 'style', `
   .flowPreview{min-width:0;overflow-wrap:anywhere}
   .flowPreview .fpButtons{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
   .flowPreview .fpButtons button{flex:1;min-height:44px;text-align:center}
   .flowPreview .fpButtons button:not(.flat,.primary){border:1px solid var(--line)}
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
  el(page, 'p', 'Simulación sin ejecutar el add-on. Elige Sí o No para probar cada camino. Los tiempos de espera se suman al instante.');
  const state = el(page, 'div', '');
  state.setAttribute('aria-live', 'polite');
  const path = el(page, 'div', '');
  const answers = [];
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
   let result;
   try { result = trace(flow, answers); }
   catch (err) {
    el(state, 'p', err.message, 'error');
    button(state, 'Volver al editor', close, 'flat');
    return;
   }
   const {steps, seconds, pending, actions} = result;
   const title = el(state, 'div', pending ? 'Decisión ' + (answers.length + 1) + ' · ¿Se cumple?' : 'Fin del recorrido', 'steps');
   title.tabIndex = -1;
   if (pending) {
    if (pending.round) el(state, 'small', 'Vuelta ' + pending.round + ' de ' + pending.rounds);
    point(state, pending.node);
    const row = el(state, 'div', '', 'fpButtons');
    for (const yes of [true, false]) button(row, yes ? 'Sí' : 'No', () => {
     answers.push(yes);
     renderPath(true);
    }, yes ? 'primary' : '');
   } else {
    const last = steps[steps.length - 1];
    if (last?.role === 'choice' && !last.round)
     el(state, 'p', 'La salida «' + (last.answer ? 'Sí' : 'No') + '» termina aquí.');
    else if (!actions) el(state, 'p', 'Este camino termina sin acciones.');
   }
   el(state, 'p', actions + (actions === 1 ? ' acción' : ' acciones') + ' · ' + seconds + ' s de espera');
   const controls = el(state, 'div', '', 'fpButtons');
   if (answers.length) button(controls, 'Reiniciar', () => { answers.length = 0; renderPath(true); }, 'flat');
   button(controls, 'Volver al editor', close, 'flat');
   el(path, 'div', 'Recorrido', 'steps');
   const list = el(path, 'ol', '');
   let round;
   for (const step of steps) {
    const row = el(list, 'li', '');
    el(row, 'small', step.time + ' s');
    const col = el(row, 'div', '');
    if (step.round && step.round !== round) el(col, 'small', 'Vuelta ' + step.round + ' de ' + step.rounds);
    round = step.round;
    const box = point(col, step.node, step.name);
    if (step.inside) box.classList.add('fpChild');
    if (step.role === 'choice') {
     const value = step.answer ? 'Sí' : 'No';
     const change = button(box, value + ' · Cambiar', () => {
      answers.length = step.index;
      renderPath(true);
     }, 'flat');
     change.setAttribute('aria-label', 'Cambiar respuesta ' + (step.index + 1) + ' · ' + value);
    }
   }
   if (focus) {
    title.focus({preventScroll:true});
    page.scrollIntoView({block:'start'});
   }
  }
  renderPath(false);
 }
 globalThis.MobileFlowPreview = {render, trace};
})();
