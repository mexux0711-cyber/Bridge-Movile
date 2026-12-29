// Bridge Mobile, GPL-3.0. Stable @minecraft/server 2.12.0.
// See https://learn.microsoft.com/minecraft/creator/scriptapi/minecraft/server/worldafterevents
(() => {
  'use strict';
  const events = [
    { id: 'spawn', label: 'Al entrar al mundo' },
    { id: 'break', label: 'Al romper un bloque' },
    { id: 'use', label: 'Al usar un objeto' }
  ];
  const actions = [
    { id: 'message', label: 'Enviar un mensaje al jugador' },
    { id: 'bar', label: 'Mostrar texto sobre la barra de objetos' },
    { id: 'xp', label: 'Dar puntos de experiencia' }
  ];

  function build({event, action, message, amount} = {}) {
    let signal, fields = 'player';
    switch (event) {
      case 'spawn': signal = 'playerSpawn'; fields = 'player, initialSpawn'; break;
      case 'break': signal = 'playerBreakBlock'; break;
      case 'use': signal = 'itemUse'; fields = 'source: player'; break;
      default: throw new Error('Elige cuándo se activa la acción.');
    }
    let effect;
    if (action === 'xp') {
      const points = typeof amount === 'string' && /^\d+$/.test(amount) ? Number(amount) : amount;
      if (!Number.isInteger(points) || points < 1 || points > 20) {
        throw new Error('Elige entre 1 y 20 puntos de experiencia.');
      }
      effect = 'player.addExperience(' + points + ');';
    } else if (action === 'message' || action === 'bar') {
      if (typeof message !== 'string' || !message.trim()) {
        throw new Error('Escribe el mensaje que verá el jugador.');
      }
      const literal = JSON.stringify(message)
        .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
      const method = action === 'message' ? 'sendMessage' : 'onScreenDisplay.setActionBar';
      effect = 'player.' + method + '(' + literal + ');';
    } else {
      throw new Error('Elige qué sucede al activar el evento.');
    }

    const lines = [
      'import { world } from "@minecraft/server";',
      '',
      'world.afterEvents.' + signal + '.subscribe(({ ' + fields + ' }) => {'
    ];
    if (event === 'spawn') lines.push('  if (!initialSpawn) return;');
    lines.push('  ' + effect, '});', '');
    return lines.join('\n');
  }
  globalThis.MobileEvents = {events, actions, build};
})();
