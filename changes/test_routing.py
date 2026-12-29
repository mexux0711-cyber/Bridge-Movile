"""Model future selector updates without requiring a new Minecraft download."""
from copy import deepcopy
import json
import re
import zipfile
import bedrock


def matches(branch, text):
    rule = branch['if']['properties']['format_version']
    return (text in rule.get('enum', []) or text == rule.get('const')
            or 'pattern' in rule and re.fullmatch(rule['pattern'], text))


with zipfile.ZipFile('changes/dev.zip') as archive:
    config = bedrock.targets(json.loads(archive.read('packages/minecraftBedrock/formatVersions.json')))
    source = json.loads(archive.read('packages/minecraftBedrock/schemas.json'))

for newer in (None, '1.26.80', '1.27.0', '2.0.0'):
    next_config = deepcopy(config)
    if newer and bedrock.version(newer) > bedrock.version(config['currentStable']):
        next_config['formatVersions'].append(newer)
        next_config['currentStable'] = newer
    schemas = deepcopy(source)
    bedrock.patch(schemas, next_config)
    for uri, schema in schemas.items():
        if not uri.startswith(bedrock.ROOT) or not uri.endswith('/main.json'):
            continue
        routes = [b for b in schema.get('allOf', [])
                  if 'format_version' in b.get('if', {}).get('properties', {})]
        if not routes:
            continue
        for fmt in ('1.26.30', '1.26.45', '1.26.70', '1.26.71', '1.26.80', '1.26.100',
                    '1.27.0', '1.27.20', '1.99.999', '2.0.0', '3.1.1', 'invalid'):
            hits = [b for b in routes if matches(b, fmt)]
            assert len(hits) == int(fmt != 'invalid'), (uri, fmt, hits)
    print('All routes verified with latest target', next_config['currentStable'])
