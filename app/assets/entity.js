// Bridge Mobile · IMe · GPL-3.0
// https://learn.microsoft.com/minecraft/creator/documents/introductiontoaddentity
// Vanilla resource paths, without copies of the images.
(() => {
  'use strict';
const tr=globalThis.BridgeLocale?.text||(s=>s);
  const textures = [
    {id:'copper_block',label:tr('Cobre'),color:'#C87351'},
    {id:'amethyst_block',label:tr('Amatista'),color:'#9669C3'},
    {id:'diamond_block',label:tr('Diamante'),color:'#54DDD1'},
    {id:'emerald_block',label:tr('Esmeralda'),color:'#27C565'},
    {id:'gold_block',label:tr('Oro'),color:'#FADA43'},
    {id:'iron_block',label:tr('Hierro'),color:'#D5D8DB'}
  ];
  // Map each face to the 16 × 16 material rather than using a cuboid UV strip.
  function cube(origin,size,detail=false) {
    const uv={};
    for(const face of ['north','south','west','east','up','down']){
      uv[face]=detail?{uv:[15,15],uv_size:[1,1]}:{uv:[0,0],uv_size:[16,16]};
    }
    return {origin,size,uv};
  }
  function model(identifier) {
    const bones=[
      {name:'body',pivot:[0,3,0],cubes:[cube([-3,3,-2.5],[6,5,5])]},
      {name:'head',parent:'body',pivot:[0,8,0],cubes:[
        cube([-5,8,-4],[10,8,8]),
        cube([-3,11,-4.25],[1,2,0.25],true),
        cube([2,11,-4.25],[1,2,0.25],true)
      ]}
    ];
    for(const [side,sign] of [['right',-1],['left',1]]){
      bones.push(
        {name:side+'_leg',parent:'body',pivot:[sign*1.75,3,0],cubes:[cube([sign*1.75-1.25,0,-2],[2.5,3,4])]},
        {name:side+'_arm',parent:'body',pivot:[sign*4,7.5,0],cubes:[cube([sign*4-1,3,-1.5],[2,4.5,3])]}
      );
    }
    return {format_version:'1.16.0','minecraft:geometry':[{
      description:{identifier,texture_width:16,texture_height:16,
        visible_bounds_width:2,visible_bounds_height:2,visible_bounds_offset:[0,0.5,0]},
      bones
    }]};
  }
  function build({id,texture,health,speed}){
    if(typeof id!=='string'||!/^(?!minecraft:)[a-z0-9_]+:[a-z0-9_]+$/.test(id))
      throw Error(tr('Usa un identificador como taller:golem_de_cobre.'));
    if(!Number.isInteger(health)||health<1||health>200)
      throw Error(tr('La vida debe ser un número entero entre 1 y 200.'));
    if(!Number.isFinite(speed)||speed<0||speed>0.5)
      throw Error(tr('Elige una velocidad entre 0 y 0,5.'));
    const material=textures.find(t=>t.id===texture);
    if(!material)throw Error(tr('Elige un material para el gólem.'));
    const [ns,slug]=id.split(':');
    const geo='geometry.'+ns+'.'+slug;
    const components={
      'minecraft:type_family':{family:[slug,'mob']},
      'minecraft:health':{value:health,max:health},
      'minecraft:collision_box':{width:0.625,height:1},
      'minecraft:physics':{has_gravity:true,has_collision:true},
      'minecraft:nameable':{},
      'minecraft:pushable':{is_pushable:speed>0,is_pushable_by_piston:true}
    };
    const description={
      identifier:id,
      materials:{default:'entity_alphatest'},
      textures:{default:'textures/blocks/'+texture},
      geometry:{default:geo},
      render_controllers:['controller.render.default'],
      spawn_egg:{base_color:material.color,overlay_color:'#222938'}
    };
    const files={
      ['BP/entities/'+slug+'.json']:{format_version:'1.21.0','minecraft:entity':{
        description:{identifier:id,is_spawnable:true,is_summonable:true,is_experimental:false},components
      }},
      ['RP/entity/'+slug+'.entity.json']:{format_version:'1.10.0','minecraft:client_entity':{description}},
      ['RP/models/entity/'+slug+'.geo.json']:model(geo)
    };
    if(speed>0){
      Object.assign(components,{
        'minecraft:movement':{value:speed},'minecraft:movement.basic':{},
        'minecraft:navigation.walk':{avoid_water:true},'minecraft:jump.static':{},
        'minecraft:behavior.float':{priority:0},
        'minecraft:behavior.random_stroll':{priority:6,speed_multiplier:1}
      });
      const walk='animation.'+ns+'.'+slug+'.walk';
      description.animations={walk};
      description.scripts={animate:[{walk:'query.is_moving'}]};
      const swing=n=>({rotation:[n+' * math.sin(query.modified_distance_moved * 90.0)',0,0]});
      files['RP/animations/'+slug+'.animation.json']={format_version:'1.8.0',animations:{
        [walk]:{loop:true,bones:{left_leg:swing(25),right_leg:swing(-25),left_arm:swing(-18),right_arm:swing(18)}}
      }};
    }
    return files;
  }
  globalThis.MobileEntity={textures,build};
})();
