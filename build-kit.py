"""Import the pinned Prowl UI primitives into the static client."""
from pathlib import Path
import sys
src = Path(sys.argv[1]) / 'app/globals.css'
lines = src.read_text(encoding='utf8').splitlines()
def block(start,end,selector):
    css = '\n'.join(lines[start-1:end])
    assert css.startswith(selector) and css.endswith('}')
    return css
theme = block(4,32,'@theme').replace('@theme',':root')
btn = block(134,166,'.btn').replace('.btn','.bb-btn')
panel = block(221,230,'.glass').replace('.glass','.bb-glass')
bar = block(333,352,'.kit-bar')
extra = [block(120,128,'.title-3d'),block(178,188,'.card'),block(190,201,'.input'),block(260,289,'.dialog')]
extra = [s.replace('.', '.bb-', 1).replace('\n.dialog-name','\n.bb-dialog-name') for s in extra]
Path('river-kit.css').write_text('/* From mudl-world/bittybeasts @ db31bd8, app/globals.css */\n' +
    '\n'.join([theme,btn,panel,bar,*extra])+'\n',encoding='utf8')
