#!/bin/sh
# 라이팅 채점 엔진(src/writing/test/grading.ts)이 원본 HTML과 같은 결과를 내는지 비교
# 사용: sh scripts/check-writing-grading/run.sh "<원본 WritingKing html 경로>"
set -e
cd "$(dirname "$0")/../.."
OUT=$(mktemp -d)
python3 -I scripts/check-writing-grading/extract_original.py "$1" "$OUT/orig_grading.cjs"
npx tsc src/writing/test/grading.ts --ignoreConfig --outDir "$OUT" --module esnext --target es2020 --skipLibCheck --moduleResolution bundler >/dev/null || true
node scripts/check-writing-grading/compare.mjs ../../backend/voca-king-api/src/main/resources/writing/levels.json "$OUT/writing/test/grading.js" "$OUT/orig_grading.cjs"
rm -rf "$OUT"
