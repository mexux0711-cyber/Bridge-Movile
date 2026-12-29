// Bundle Dev Studios · GPL-3.0
// Keys checked against the vanilla terrain_texture and item_texture atlases in
// Mojang/bedrock-samples v1.21.130.3 and v1.26.70.3. Colors are UI hints only.
(() => {
  'use strict';
  const format = '1.21.90';
  const texture = (id, label, color) => ({id, label, color});
  const blocks = [
    texture('amethyst_block', 'Amatista', '#9467cb'),
    texture('cobblestone', 'Roca', '#818181'),
    texture('brick', 'Ladrillo', '#b76650'),
    texture('copper_block', 'Cobre', '#d88861'),
    texture('iron_block', 'Hierro', '#ccceca'),
    texture('gold_block', 'Oro', '#f7d742'),
    texture('diamond_block', 'Diamante', '#55dbd5'),
    texture('emerald_block', 'Esmeralda', '#39cc72'),
    texture('moss_block', 'Musgo', '#637d36'),
    texture('obsidian', 'Obsidiana', '#3e315f'),
    texture('glowstone', 'Piedra luminosa', '#f6bb65'),
    texture('snow', 'Nieve', '#ecf8ff')
  ];
  const items = [
    texture('amethyst_shard', 'Fragmento de amatista', '#ab88e6'),
    texture('diamond', 'Diamante', '#55dbd5'),
    texture('emerald', 'Esmeralda', '#39cc72'),
    texture('gold_ingot', 'Lingote de oro', '#f7d742'),
    texture('iron_ingot', 'Lingote de hierro', '#ccceca'),
    texture('nether_star', 'Estrella del Nether', '#e6f6fa'),
    texture('ender_pearl', 'Perla de Ender', '#298a83'),
    texture('blaze_rod', 'Vara de blaze', '#f19c2c'),
    texture('feather', 'Pluma', '#ddd5c4'),
    texture('paper', 'Papel', '#f5f1df'),
    texture('apple', 'Manzana', '#e64633'),
    texture('brick', 'Ladrillo', '#b76650')
  ];
  function validate(o, choices) {
    if (typeof o.id !== 'string' || !/^(?!minecraft:)[a-z0-9_][a-z0-9_.-]*:[a-z0-9_][a-z0-9_.-]*$/.test(o.id))
      throw Error('Usa un identificador propio en minúsculas, por ejemplo taller:cristal.');
    if (typeof o.name !== 'string' || !o.name.trim() || /[\x00-\x1f]/.test(o.name))
      throw Error('Escribe un nombre visible en una sola línea.');
    if (!choices.some(t => t.id === o.texture)) throw Error('Elige una apariencia de la lista.');
  }
  function block(o) {
    validate(o, blocks);
    if (!Number.isInteger(o.light) || o.light < 0 || o.light > 15)
      throw Error('Elige un nivel de luz de 0 a 15.');
    if (!Number.isFinite(o.seconds) || o.seconds <= 0)
      throw Error('El tiempo de rotura debe ser mayor que cero.');
    return {
      format_version: format,
      'minecraft:block': {
        description: {identifier: o.id, menu_category: {category: 'construction'}},
        components: {
          'minecraft:display_name': o.name.trim(),
          'minecraft:geometry': 'minecraft:geometry.full_block',
          'minecraft:material_instances': {'*': {texture: o.texture, render_method: 'opaque'}},
          'minecraft:light_emission': o.light,
          // Keep seconds_to_destroy for this format. 1.26.70+ uses a different property.
          'minecraft:destructible_by_mining': {seconds_to_destroy: o.seconds}
        }
      }
    };
  }
  function item(o) {
    validate(o, items);
    if (![1, 16, 64].includes(o.stack)) throw Error('Elige una pila de 1, 16 o 64 objetos.');
    if (typeof o.shiny !== 'boolean') throw Error('Activa o desactiva el brillo.');
    return {
      format_version: format,
      'minecraft:item': {
        description: {identifier: o.id, menu_category: {category: 'items'}},
        components: {
          'minecraft:display_name': {value: o.name.trim()},
          'minecraft:icon': {textures: {default: o.texture}},
          'minecraft:max_stack_size': o.stack,
          'minecraft:glint': o.shiny
        }
      }
    };
  }
  globalThis.BedrockBasics = {block:{textures:blocks, build:block}, item:{textures:items, build:item}};
})();
