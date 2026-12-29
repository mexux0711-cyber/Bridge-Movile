"""Version routing shared by bridge's JSON worker and tree editor."""
from copy import deepcopy
import json
from pathlib import Path
import posixpath
import re

ROOT = 'file:///data/packages/minecraftBedrock/schema/'
DATA = json.loads(Path(__file__).with_name('components.json').read_text())
TARGETS = [f'1.26.{i}' for i in range(30, 71, 10)]


def version(text):
    return tuple(map(int, text.split('.')))


def targets(config):
    config['formatVersions'] = sorted(set(config['formatVersions'] + TARGETS), key=version)
    config['currentStable'] = max(config['currentStable'], *TARGETS, key=version)
    return config


def newer_than(text):
    """Anchored decimal tuple comparison without converting 1.26.100 to 1.26.1."""
    def greater(number):
        s = str(number)
        choices = ['[1-9][0-9]{%d,}' % len(s)]
        for i, ch in enumerate(s):
            if ch != '9':
                choices.append(s[:i] + '[%d-9]' % (int(ch) + 1)
                               + '[0-9]{%d}' % (len(s) - i - 1))
        return '(?:' + '|'.join(choices) + ')'

    major, minor, patch = version(text)
    part = r'(?:0|[1-9][0-9]*)'
    return (rf'^(?:{greater(major)}\.{part}\.{part}|{major}\.{greater(minor)}\.{part}'
            rf'|{major}\.{minor}\.{greater(patch)})$')


def tree_support(js, patterns):
    # bridge ignores pattern in its Tree Editor. Implement only our exact
    # comparator here. Leave unrelated user and extension schemas untouched.
    anchor = 'const l=Vs.get(r);if(l===void 0){if(sp.has(r))'
    assert js.count(anchor) == 1
    patch = '''const l=r==="pattern"&&%s.includes(o)?class extends de{
      get types(){return []}
      getSchemasFor(){return []}
      getCompletionItems(){return []}
      validate(value){return typeof value==="string" && new RegExp(this.value).test(value)
        ? [] : [{severity:"warning",message:"Expected a newer Bedrock format"}]}
    }:Vs.get(r);if(l===void 0){if(sp.has(r))''' % json.dumps(sorted(patterns))
    return js.replace(anchor, patch)


def relevant(entry, fmt):
    return version(entry['since']) <= fmt and ('until' not in entry or fmt < version(entry['until']))


def edit_object(doc, fields):
    options = doc.get('oneOf', doc.get('anyOf', [doc]))
    obj, = [option for option in options if option.get('type') == 'object']
    props = obj.setdefault('properties', {})
    for name, entry in fields.items():
        head, dot, rest = name.partition('.')
        if dot:
            node = props[head]
            if node.get('type') == 'array':
                node = node['items']
            if 'allOf' in node:
                node, = [x for x in node['allOf'] if rest.split('.')[0] in x.get('properties', {})]
            edit_object(node, {rest: entry})
            continue
        if 'appendItems' in entry or 'appendEnum' in entry:
            node = props[name]
            if 'appendItems' in entry:
                node['description'] = 'Choose at least one placement state.'
                node = node['items']
            for value in entry.get('appendItems', entry.get('appendEnum')):
                if value not in node['enum']:
                    node['enum'].append(value)
            continue
        if 'replaces' in entry:
            old = entry['replaces']
            del props[old]
            if old in obj.get('required', []):
                obj['required'].remove(old)
        props[name] = deepcopy(entry['schema'])
        if entry.get('required') and name not in obj.setdefault('required', []):
            obj['required'].append(name)


def snapshot(schemas, kind, source, text):
    """Clone only modified paths, next to originals so relative refs still work."""
    fmt, additions = version(text), DATA[kind]
    label = 'mobile-' + text + '-'

    def fork(parent, ref, tag=''):
        folder, name = posixpath.split(ref['$ref'])
        path = posixpath.normpath(posixpath.join(posixpath.dirname(parent), folder, name))
        dest = posixpath.join(posixpath.dirname(path), label + tag + name)
        ref['$ref'] = posixpath.join(folder, posixpath.basename(dest))
        if ROOT + dest not in schemas:
            schemas[ROOT + dest] = deepcopy(schemas[ROOT + path])
        return dest, schemas[ROOT + dest]

    link = {'$ref': source}
    main, doc = fork(kind + '/main.json', link)
    body = doc['properties']['minecraft:' + kind]['properties']
    indexes = {}
    for ref in body['components']['allOf']:
        if ref.get('$ref') not in ('./components/_main.json', './behaviors/_main.json'):
            continue
        group = ref['$ref'].split('/')[1]
        location, index = fork(main, ref)
        indexes[group] = location, index
    if kind == 'entity':
        groups = body['component_groups']['allOf'][-1]['additionalProperties']
        groups['allOf'] = deepcopy(body['components']['allOf'])
    if kind == 'block':
        desc_path, desc = fork(main, body['description'])
        indexes['traits'] = fork(desc_path, desc['properties']['traits'])

    for group, (path, index) in indexes.items():
        props = (index['allOf'][0] if 'allOf' in index else index)['properties']
        for name, entry in additions['components'].items():
            target = 'behaviors' if name.startswith('minecraft:behavior.') else 'components'
            if target != group or not relevant(entry, fmt):
                continue
            assert name not in props, (name, 'review upstream implementation')
            props[name] = deepcopy(entry['schema'])
            if entry.get('stableSince') and fmt < version(entry['stableSince']):
                props[name]['description'] += ' Stable in Bedrock ' + entry['stableSince'] + ' and later.'
        table = additions.get('traits', {}) if group == 'traits' else additions['fields']
        for key, changes in table.items():
            if key not in props:
                continue
            fields = {k: v for k, v in changes.items() if relevant(v, fmt)}
            if not fields and not (kind == 'entity' and key == 'minecraft:projectile' and fmt >= (1, 26, 30)):
                continue
            ref = props[key]
            # Both options graduated in 26.30. Keep the project's dynamic
            # voxel identifiers and the full projectile object.
            if (kind, key) in {('entity', 'minecraft:projectile'), ('block', 'minecraft:geometry')}:
                ref = props[key] = ref['then']
                if key == 'minecraft:geometry':
                    fields.pop('culling_shape', None)
            choices = [ref['then'], ref['else']] if 'then' in ref else [ref]
            for item in choices:
                component = fork(path, item)[1] if '$ref' in item else item
                edit_object(component, fields)
                if key == 'minecraft:geometry':
                    options = component['anyOf']
                    for option in (options[1], options[-1]['properties']['identifier']['anyOf'][1]):
                        option['enum'].append('minecraft:geometry.full_block_v1')
                if key == 'minecraft:destructible_by_mining':
                    obj = {k: component.pop(k) for k in ('type', 'properties', 'required')}
                    component['oneOf'] = [obj, {'type': 'boolean'}]
        if group == 'components':
            for name, entry in additions.get('variants', {}).items():
                if relevant(entry, fmt):
                    _, component = fork(path, props[name])
                    array, = [x for x in component['oneOf'] if x.get('type') == 'array']
                    array.update(entry['arrayConstraints'])
                    component['oneOf'].append(deepcopy(entry['schema']))

    if kind == 'block':
        refs = deepcopy(body['components']['allOf'])
        ref, = [r for r in refs if r['$ref'].startswith('./components/')]
        _, perm = fork(main, ref, 'permutation-')
        for name, entry in additions['components'].items():
            if entry.get('baseOnly'):
                perm['allOf'][0]['properties'].pop(name, None)
        body['permutations']['items']['properties']['components']['allOf'] = refs

    return link['$ref']


def patch(schemas, config):
    stable = config['currentStable']
    pattern = newer_than(stable)
    patterns = {pattern}
    count = 0
    for uri, root in list(schemas.items()):
        if not uri.startswith(ROOT) or not uri.endswith('/main.json'):
            continue
        cases = {}
        for condition in root.get('allOf', []):
            rule = condition.get('if', {}).get('properties', {}).get('format_version', {})
            for text in rule.get('enum', [rule.get('const')]):
                if isinstance(text, str) and re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+', text):
                    cases[text] = condition['then']
        if not cases:
            continue
        kind = uri[len(ROOT):].split('/')[0]
        last = max(cases, key=version)
        assert version(last) <= version(stable), (kind, last, stable)
        previous = cases[last]['$ref']
        # Never replace an older format with the current schema.
        if kind == 'item' and '1.21.130' in cases:
            # 1.21.130 and 1.26.0 share a branch in the pinned package.
            early = cases['1.21.130']
            early['$ref'] = snapshot(schemas, kind, early['$ref'], '1.21.130')
        if kind in DATA:
            cases[last]['$ref'] = snapshot(schemas, kind, previous, last)
        for text in config['formatVersions']:
            if version(text) <= version(last):
                continue
            dest = snapshot(schemas, kind, previous, text) if kind in DATA else previous
            cases[text] = {'$ref': dest}
            root['allOf'].append({'if': {'required': ['format_version'], 'properties': {
                'format_version': {'enum': [text]}}}, 'then': cases[text]})
        # Some packs use a hotfix number between two release targets.
        # Route those to the preceding snapshot without listing them as targets.
        ordered = sorted(cases, key=version)
        for left, right in zip(ordered, ordered[1:]):
            a, b = version(left), version(right)
            if a < (1, 26, 0):
                continue
            if a[:2] == b[:2] and b[2] - a[2] <= 100:
                if b[2] == a[2] + 1:
                    continue
                gap = {'enum': [f'{a[0]}.{a[1]}.{n}' for n in range(a[2] + 1, b[2])]}
            else:
                # A new minor release must not strand later patches of the old one.
                between = '^(?!' + newer_than(right)[1:] + '|' + re.escape(right) + '$)' + newer_than(left)[1:]
                patterns.add(between)
                gap = {'type': 'string', 'pattern': between}
            root['allOf'].append({'if': {'required': ['format_version'], 'properties': {
                'format_version': gap}}, 'then': deepcopy(cases[left])})
        # A future format still gets completions. The version selector only
        # lists reviewed targets. Never write a replacement into user JSON.
        assert stable in cases
        root['allOf'].append({'if': {'required': ['format_version'], 'properties': {
            'format_version': {'type': 'string', 'pattern': pattern}}},
            'then': deepcopy(cases[stable])})
        count += 1
    assert count >= 34, 'Missing versioned schemas'
    print('Version routing:', count, 'schema families through', stable)
    return patterns
