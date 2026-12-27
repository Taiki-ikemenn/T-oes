#!/usr/bin/env python3
"""src/ をつなげて index.html を作る"""
import os, json, re
D = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(D, 'src')
r = lambda f: open(os.path.join(S, f), encoding='utf-8').read()
notes = json.load(open(os.path.join(D, 'version.json'), encoding='utf-8')).get('notes', [])
JS = ['data.js', 'food.js', 'core.js', 'db.js', 'menu.js', 'lang.js', 'tablet.js', 'mobile.js', 'kitchen.js', 'list.js', 'wait.js', 'admin.js', 'main.js']
html = r('head.html') + r('style.css') + r('body.html') + '\n'.join(r(f).replace('/*NOTES*/[]', json.dumps(notes, ensure_ascii=False)) for f in JS) + '\n</script>\n</body>\n</html>\n'
open(os.path.join(D, 'index.html'), 'w', encoding='utf-8').write(html)
ver = re.search(r"const VERSION = '([^']+)'", r('data.js')).group(1)
vj = os.path.join(D, 'version.json'); old = json.load(open(vj, encoding='utf-8'))
old['version'] = ver; json.dump(old, open(vj, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('ok', len(html), 'v' + ver)
