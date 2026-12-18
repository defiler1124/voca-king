import json, sys
src, out = sys.argv[1], sys.argv[2]
lines = open(src, encoding='utf-8').read().split('\n')
line = next(l for l in lines if l.startswith('const LEVELS = ['))
levels, _ = json.JSONDecoder().raw_decode(line[line.index('['):])
assert len(levels) == 12
days = sum(len(L['days']) for L in levels)
sents = sum(len(d['s']) for L in levels for d in L['days'])
quiz = sum(len(d.get('q', [])) for L in levels for d in L['days'])
assert (days, sents, quiz) == (224, 1792, 1280), (days, sents, quiz)
json.dump(levels, open(out, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('levels', len(levels), 'days', days, 'sentences', sents, 'quiz', quiz)
