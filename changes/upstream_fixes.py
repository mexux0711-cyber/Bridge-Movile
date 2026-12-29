# Corrections to the 1.26.20 bridge-core editor-packages snapshot (MIT).
# Data source for the box format: https://github.com/Mojang/bedrock-samples/blob/v1.26.70.3/behavior_pack/shapes/box_16x8x16.json
import json, zipfile
from pathlib import Path

def fix_locale(source):
    # LocaleManager merges every translation over the built-in English object.
    prop='"upcomingCreatorFeatures":{"name":'
    if prop in source and '"experimentalCustomProjectileFeatures":{"name":' not in source:
        labels={"experimentalCustomProjectileFeatures":{"name":"Custom Projectiles","description":"Suggest experimental options for custom projectiles."},
        "experimentalVoxelShapeFeatures":{"name":"Voxel Shapes","description":"Enable the Voxel Shape file template and suggestions for block shapes."}}
        source=source.replace(prop,json.dumps(labels,separators=(',',':'))[1:-1]+','+prop,1)
    source=source.replace('"fileType":{"aimAssistCategories":','"fileType":{"voxelShape":"Voxel Shape","aimAssistCategories":',1)
    return source

def fix_entry(name, contents):
    if name == 'packages/minecraftBedrock/preset/simpleFile/voxelShape/voxelShape.json':
        return json.dumps({"format_version":"1.21.110","minecraft:voxel_shape":{"description":{"identifier":"{{PROJECT_PREFIX}}:{{FILE_NAME}}"},"shape":{"boxes":[{"min":[0,0,0],"max":[16,8,16]}]}}},indent=2).encode()
    if name == 'packages/minecraftBedrock/presets.json':
        obj=json.loads(contents)
        entry=obj['file:///data/packages/minecraftBedrock/preset/simpleFile/voxelShape/manifest.json']
        entry["description"]="Create a half-height voxel shape for a block."
        inject=entry["createFiles"][0][2]["inject"]
        if "PROJECT_PREFIX" not in inject: inject.append("PROJECT_PREFIX")
        return json.dumps(obj,separators=(',',':'),ensure_ascii=False).encode()
    return contents

if __name__ == '__main__':
    import sys
    with zipfile.ZipFile(sys.argv[1]) as src, zipfile.ZipFile(sys.argv[2],"w") as out:
        for f in src.infolist():
            out.writestr(f,fix_entry(f.filename,src.read(f)))
