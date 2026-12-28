"""Build the reviewed offline bundle from this checkout."""
from pathlib import Path
import os,subprocess,sys
def run(*args):subprocess.run(args,check=True)
def build():
 assert Path('catalog.json').is_file()
 for script in ('library/build','write/build','teach/build','projects/build','citation/generate'):
  run(sys.executable,script+'.py')
 # Path.write_text follows the OS. Keep suite-generated text reproducible on Unix and Windows.
 for suite in ('library','write','teach','projects'):
  for path in Path(suite).rglob('*'):
   if path.is_file() and path.suffix in ['.md','.json','.html'] and path.name!='template.html':
    path.write_bytes(path.read_bytes().replace(b'\r\n',b'\n'))
 run('node','build.js')
 run('node','quality13/learners.js')
if __name__=='__main__':
 if os.environ.get('QUILLRATIO_BASE_URL'):raise SystemExit('Unset QUILLRATIO_BASE_URL for offline builds')
 build()
