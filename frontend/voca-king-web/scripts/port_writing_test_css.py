"""
원본 Writing King CSS 중 셀프테스트(STEP 3) 화면 규칙만 뽑아 변환한다.
- 모든 클래스명에 wkt- 접두어 (보카킹 스펠링 게임 CSS와 이름 충돌 방지)
- 모든 선택자를 .writing-king 아래로 한정 (body.kid → .writing-king.wkt-kid)
- @keyframes 이름에 wkt- 접두어
사용: python3 -I scripts/port_writing_test_css.py <원본.html> src/writing/selftest.css
"""
import re, sys

src, out = sys.argv[1], sys.argv[2]
h = open(src, encoding='utf-8').read()
css = h.split('<style>')[1].split('</style>')[0]
css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)

# 셀프테스트 화면의 주 요소 (이 중 하나 이상이 선택자에 있어야 함)
MAIN = re.compile(r'^(sp-|ty-|tile|kb|key|wkb|choice|dot|round-label|focus-chip|q-type|test-ko|answer-input|hint-|row-btns|blank-'
                  r'|compare-row|compare-label|err-|result-|start-|pass-badge|stats-|intro-list|step-card|steps$|group-label|rules$'
                  r'|st-intro|st-big|st-title|st-desc|st-n$|st-start|key-fly|pop-ring|pop-bit|wc|cfx|cert|photo-msg|diff-explain'
                  r'|gain-msg|rep-dots|card$|game$|big-btn|chk$)')
# 함께 쓰이는 상태·보조 클래스
MOD = set('on cur done fill wait pop wave ok no now retry boss used bad hint right wide empty correct-border wrong-border mine '
          'correct-ans first coin locked next ic st recall yay sent-done sm gap fixed punct multi ck-dim ck-was ck-next sp-donel '
          'sp-was sp-punct tile-ok tile-no hintb peek hide lv2 r2 t2 t3 boom press lock check ghost gold chk num ko kid '
          'wk-fn wk-space wk-p paper shake last sb kb-punct'.split())
EXCLUDE = re.compile(r'^(g-|tab|echo|chunk|say|mic|note|formula|rule-|mini-play|sentence|mc-|lv-|day-|rp-|wk-g|wk-b|wk-c|wk-h|wk-n|wk-r|wk-s|wk-t)')

def sel_ok(s):
    s = s.strip()
    if not s or '#' in s: return False
    if re.search(r'(^|\s)(html|:root)(?![\w-])', s): return False
    if re.search(r'(^|\s)body(?![\w.-])', s): return False
    classes = re.findall(r'\.([a-zA-Z][\w-]*)', s)
    if not classes: return False
    if s.startswith('body.kid'): classes = [c for c in classes if c != 'kid']
    if any(EXCLUDE.match(c) and c not in MOD for c in classes): return False
    if not any(MAIN.match(c) for c in classes): return False
    return all(MAIN.match(c) or c in MOD for c in classes)

def split_top(sel):
    """괄호 밖 쉼표로만 나누고, 'A :is(x, y)' 는 'A x', 'A y' 로 펼친다"""
    parts, depth, cur = [], 0, ''
    for ch in sel:
        if ch == '(': depth += 1
        elif ch == ')': depth -= 1
        if ch == ',' and depth == 0:
            parts.append(cur); cur = ''
        else:
            cur += ch
    parts.append(cur)
    out = []
    for s in parts:
        m = re.match(r'^(.*?):is\(([^()]*)\)(.*)$', s.strip())
        if m:
            out += [m.group(1) + x.strip() + m.group(3) for x in m.group(2).split(',')]
        else:
            out.append(s)
    return out

def conv_sel(s):
    s = s.strip()
    kid = s.startswith('body.kid')
    if kid: s = s[len('body.kid'):].strip()
    s = re.sub(r'\.([a-zA-Z][\w-]*)', lambda m: '.wkt-' + m.group(1), s)
    return ('.writing-king.wkt-kid ' if kid else '.writing-king ') + s

rules = re.findall(r'(@media[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}|@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}|@supports[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}|[^{}@]+\{[^{}]*\})', css)
frames, out_rules = {}, []
for r in rules:
    if r.startswith('@keyframes'):
        frames[r.split()[1].split('{')[0]] = r
        continue
    if r.startswith('@media') or r.startswith('@supports'):
        if 'print' in r.split('{', 1)[0]: continue
        head, body = r.split('{', 1)
        keep = []
        for sel, decl in re.findall(r'([^{}]+)\{([^{}]*)\}', body):
            sels = [x for x in split_top(sel) if sel_ok(x)]
            if sels: keep.append(','.join(conv_sel(x) for x in sels) + '{' + decl + '}')
        if keep: out_rules.append(head.strip() + '{' + ''.join(keep) + '}')
        continue
    sel, decl = r.split('{', 1)
    sels = [x for x in split_top(sel) if sel_ok(x)]
    if sels: out_rules.append(','.join(conv_sel(x) for x in sels) + '{' + decl)

joined = '\n'.join(out_rules)
needed = [n for n in frames if re.search(r'(?<![\w-])' + re.escape(n) + r'(?![\w-])', joined)]
def ren(t):
    for n in sorted(needed, key=len, reverse=True):
        t = re.sub(r'(?<![\w-])' + re.escape(n) + r'(?![\w-])', 'wkt-' + n, t)
    return t
final = [ren(frames[n]) for n in needed] + [ren(r) for r in out_rules]
hdr = ("/*\n * 라이팅 셀프테스트(STEP 3) 스타일 — 원본 Writing King CSS 자동 변환 (scripts/port_writing_test_css.py)\n"
       " * 클래스 wkt- 접두어 · .writing-king 범위 · 애니메이션 이름 wkt- 접두어 → 보카킹 CSS와 충돌하지 않음\n"
       " * 직접 고치지 말고 스크립트로 다시 만들 것 (덧붙일 규칙은 writing-king.css에)\n */\n")
open(out, 'w', encoding='utf-8').write(hdr + '\n'.join(final) + '\n')
print('rules', len(out_rules), 'keyframes', len(needed))
