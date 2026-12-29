"""Generate the Manifest V3 editor schema from the workshop rules and pinned editor.

Only the Bedrock manifest entry is replaced. All existing relative references
and the triple_integer definition stay at their original URI for older packs.
"""
from copy import deepcopy
import json
from pathlib import Path

URI = 'file:///data/packages/minecraftBedrock/schema/manifest/main.json'


def definitions():
    path = Path(__file__).resolve().parents[1] / 'app/assets/pack-rules.js'
    text = path.read_text(encoding='utf-8')
    start = 'const definition = '
    assert text.count(start) == 1, 'Missing shared pack rules'
    rules, end = json.JSONDecoder().raw_decode(text.split(start)[1])
    assert text.split(start)[1][end] == ';' and rules['format'] == 3
    return rules


def field(kind, description, **schema):
    return dict(type=kind, description=description, **schema)


def settings(rules):
    controls = rules['controls']
    limits = rules['limits']
    option = dict(type='object', required=['name', 'text'], properties={
        'name': field('string', 'Unique value used by defaults, scripts and Molang.', minLength=1),
        'text': field('string', 'Player-facing option label or translation key.', minLength=1)
    })
    fields = {
        'type': field('string', 'Choose a control to see its fields. Multiselect requires Bedrock '
                      + controls['multiselect']['since'] + ' or later.', enum=list(controls)),
        'text': field('string', 'Visible text or a translation key in texts/*.lang.'),
        'name': field('string', 'Unique setting ID with your own namespace, such as example:power.',
                      pattern=rules['idPattern']),
        'min': field('number', 'Lowest selectable value, including decimal values.'),
        'max': field('number', 'Highest selectable value. Choose a value above min.'),
        'step': field('number', 'Positive increment between slider positions.', exclusiveMinimum=0),
        'options': field('array', 'List the choices in display order. Give each one a unique name.',
                         minItems=limits['minOptions'], maxItems=limits['options'], items=option),
        'defaults': field('array', 'Initially selected option names. An empty list selects none.',
                          items={'type': 'string', 'minLength': 1}, maxItems=limits['options'], uniqueItems=True),
        'selection_text': field('string', 'Optional text shown instead of the selected names. Requires Bedrock '
                                + rules['selectionTextSince'] + ' or later.')
    }
    default_text = {
        'boolean': 'Initial switch position, true or false.',
        'number': 'Initial slider value within the range, aligned to the step.',
        'string': 'Initial choice. Use one of the option names.'
    }
    # bridge. shows every branch of oneOf in the tree editor. Use a discriminator
    # with if/then instead so the two editors offer the same contextual keys.
    item = dict(type='object', required=['type', 'text'],
                properties={k: fields[k] for k in ['type', 'text']}, allOf=[])
    for control, spec in controls.items():
        branch = {}
        for key in spec['required'] + spec.get('optional', []):
            if key == 'default':
                value = spec['value']
                branch[key] = field(value, default_text[value])
                if value == 'string':
                    branch[key]['minLength'] = 1
            elif key not in item['properties']:
                branch[key] = fields[key]
        child = {'properties': branch, 'required': spec['required']}
        # Report misplaced known keys, but leave future properties intact.
        invalid = (set(fields) | {'default'}) - set(item['properties']) - set(branch)
        if invalid:
            child['not'] = {'anyOf': [{'required': [key]} for key in sorted(invalid)]}
        item['allOf'].append({
            'if': {'required': ['type'], 'properties': {'type': {'const': control}}},
            'then': child
        })
    return field('array', 'Custom pack settings in display order. Behavior packs use world values. '
                 'Resource packs use per-player values. Omit this property if empty.',
                 items=item, minItems=1, maxItems=limits['settings'])


def patch(schemas):
    rules = definitions()
    original = schemas[URI]
    props = original['properties']
    assert props['format_version']['enum'] == [1, 2] and 'settings' not in props
    selector = field('integer', 'Use 3 for custom pack settings and version strings. '
                     'Keep 1 or 2 when editing legacy packs.', enum=[1, 2, rules['format']])
    legacy = deepcopy(props)
    legacy['format_version'] = selector
    # Preserve all original V1/V2 array recipes and allow the SemVer
    # alternatives supported by V2 when reading already-authored content.
    semver = lambda text: field('string', text, pattern=rules['versionPattern'])
    for group in [legacy['header'], legacy['modules']['items']]:
        for key, value in list(group['properties'].items()):
            if value.get('$ref') == '#/definitions/triple_integer':
                group['properties'][key] = {
                    'description': value.get('description', 'Pack or module version.'),
                    'anyOf': [value, semver('Version string such as 1.0.0.')]
                }

    modern = deepcopy(props)
    modern['format_version'] = selector
    modern['settings'] = settings(rules)
    modern['has_education_metadata'] = field('boolean', 'Whether this pack contains education metadata.')
    uuid = field('string', 'Unique ID. Keep existing UUIDs when updating this pack.',
                 pattern=r'^[a-fA-F0-9]{8}(?:-[a-fA-F0-9]{4}){3}-[a-fA-F0-9]{12}$')
    header = modern['header']
    header['required'] = ['name', 'uuid', 'version']
    header['properties']['name']['minLength'] = 1
    header['properties'].update(
        uuid=uuid,
        version=semver('Pack version as text, for example 1.0.0. Increase it for updates.'),
        min_engine_version=semver('Minimum game version as text, required for behavior and resource packs.'),
        base_game_version={'description': 'Game version for a world template, or * for the current version.',
                           'anyOf': [semver('Game version as text.'), {'const': '*'}]},
        pack_scope=field('string', 'Where the resource pack may be activated.', enum=['any', 'world', 'global']),
        allow_random_seed=field('boolean', 'Allow changing the seed in a world template.'),
        platform_locked=field('boolean', 'Whether the pack is locked to its platform.'),
        pack_optimization_version=field('string', 'Version of the optimization format for this pack.'))

    modules = modern['modules']
    modules['description'] = 'Declare at least one module. Each needs a different UUID.'
    modules['minItems'] = 1
    module = modules['items']
    module['properties'].update(
        type=field('string', 'Use data for behavior packs, resources for resource packs and script for JavaScript.',
                   enum=['resources', 'data', 'script', 'interface', 'world_template', 'client_data']),
        description=field('string', 'What this module provides.'),
        uuid=uuid, version=semver('Module version as a string, for example 1.0.0.'))
    script = {key: module['properties'].pop(key) for key in ('entry', 'language')}
    script['entry'].update(description='Relative script path inside the pack, such as scripts/main.js.', minLength=1)
    script['language']['description'] = 'Supported scripting language.'
    module.pop('additionalProperties')
    module['if'] = {'required': ['type'], 'properties': {'type': {'const': 'script'}}}
    module['then'] = {'properties': script, 'required': list(script)}

    dep = modern['dependencies']['items']
    dep.pop('additionalProperties')
    dep['properties']['module_name']['description'] = 'Name of a native module such as @minecraft/server.'
    dep['properties'].pop('version')
    dep['if'] = {'required': ['module_name']}
    dep['then'] = {'properties': {
        'version': {'description': 'Module version, including the -beta suffix when required.',
                    'anyOf': [semver('API version as text.'), {'enum': rules['versionSelectors']}]},
        'optional': field('boolean', 'Mark this native module dependency as optional.')
    }}
    dep['else'] = {'properties': {'version': semver('Match the referenced pack’s header.version.')}}
    metadata = modern['metadata']
    metadata['description'] = 'Optional credits and licensing. Some Preview versions need an author.'
    metadata['properties'].update(
        authors=field('array', 'Pack authors in credit order.', items={'type': 'string'}),
        product_type=field('string', 'Product category for this pack.'))
    modern['subpacks'] = field('array', 'Alternative resource folders for different devices.', items={
        'type': 'object', 'required': ['name', 'folder_name', 'memory_performance_tier'],
        'properties': {
            'folder_name': field('string', 'Directory inside subpacks.'),
            'name': field('string', 'Visible subpack name.'),
            'memory_performance_tier': field('integer', 'Device memory tier from 0 to 5.', minimum=0, maximum=5)
        }
    })

    # Numeric versions after V3 retain the most recent known completions, with
    # a version warning. Tree ignores minimum, so exclude legacy values explicitly.
    schemas[URI] = {
        'type': 'object', 'title': original['title'], 'description': original['description'],
        'required': original['required'], 'definitions': original['definitions'],
        'if': {'required': ['format_version'], 'properties': {
            'format_version': {'type': 'integer', 'minimum': rules['format'], 'not': {'enum': [0, 1, 2]}}
        }},
        'then': {'properties': modern},
        'else': {'properties': legacy, 'additionalProperties': False}
    }
