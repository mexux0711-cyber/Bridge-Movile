"""Trace only a disposable test build prepared inside a hosted Linux runner."""
from pathlib import Path
import os

if os.getenv('RUNNER_ENVIRONMENT') != 'github-hosted' or os.getenv('GITHUB_ACTIONS') != 'true':
    raise SystemExit('Only enabled on hosted runners')
p = Path('app/Main.java')
s = p.read_text()
marker = 'web.setWebChromeClient(new WebChromeClient(){'
if marker not in s:
    raise RuntimeError('Review WebView instrumentation')
p.write_text(s.replace(marker, marker+'''
   @Override public boolean onConsoleMessage(ConsoleMessage msg){
    android.util.Log.i("SBStartup", msg.message().substring(0,Math.min(240,msg.message().length()))+" @ "+msg.lineNumber());
    return true;
   }'''))
p = Path('app/Recovery.java')
s = p.read_text().replace("import('/", "import(location.origin+'/")
p.write_text(s.replace('catch(()=>{window.__sbBoot.state=-1', 'catch(e=>{console.error(String(e),e.stack);window.__sbBoot.state=-1'))
