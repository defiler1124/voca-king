"""원본 HTML의 채점 함수(GRADING ~ GAME ITEM BUILDERS, firstLetterHint, tileNorm·correctPrefix)를 CommonJS로 뽑는다"""
import sys
lines = open(sys.argv[1], encoding='utf-8').read().split('\n')
def find(s): return next(i for i, l in enumerate(lines) if l.startswith(s))
a, b = find('function expandContractions'), find('/* ================= GAME ITEM BUILDERS')
code = '\n'.join(lines[a:b]) + '\n' + lines[find('function firstLetterHint')]
c, d = find('const tileNorm='), find('function judgeTileWrong')
code += '\n' + '\n'.join(lines[c:d])
esc = next(l for l in lines if l.startswith('function escapeHtml'))
open(sys.argv[2], 'w').write(esc + '\n' + code + '\nmodule.exports={isCorrect,bestDiff,buildUnderlinedCorrect,explainDiff,classifyErrors,firstLetterHint,correctPrefix,normalizeSentence};\n')
