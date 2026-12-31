"""Compare the latest public upgrade with the candidate on isolated API 35 AVDs."""
import json
import os
import emulator as em


def probe():
    em.require(os.environ['IMAGE'] in ('35;google_apis_ps16k;x86_64', '35;default;x86_64'), 'Use the matched API 35 image')
    em.guard()
    public = sorted(row['code'] for row in json.loads((em.HERE/'public.json').read_text()))
    pairs = {'prior': public[-2:], 'candidate': [public[-1], em.CODE]}
    previous, target = pairs[os.environ['VARIANT']]
    em.sample_boot()
    em.install(target)
    em.require(em.launch('clean'), 'Editor unavailable on a clean installation')
    for restart in range(1, 3):
        em.shell('am', 'force-stop', em.PACKAGE)
        em.require(not em.shell('pidof', em.PACKAGE, check=False), 'Expected a cold process')
        em.require(em.launch(f'cold-{restart}'), 'Editor unavailable after cold start')
    em.uninstall()
    for attempt in range(1, 4):
        before = em.install(previous)
        after = em.install(target, True)
        em.require(before == after and any(before.values()), 'Installation identity changed')
        em.record('upgrade-probe', previous=previous, target=target, attempt=attempt)
        em.require(em.launch(f'upgrade-{attempt}'), 'Editor unavailable after replacement')
        em.uninstall()
    em.require_uninterrupted()


if __name__ == '__main__':
    probe()
