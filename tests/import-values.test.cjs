const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const [,code] = html.match(/\/\* BEGIN import values:[^*]*\*\/([\s\S]*?)\/\* END import values \*\//);
const {parseNum,normMonth} = vm.runInNewContext(code+';({parseNum,normMonth})',{Date});
test('normalize only unambiguous, real calendar months/dates',()=>{
  for(const [v,expected] of [['2026年1月','2026-01'],['2024/2/29','2024-02'],['5月','2026-05'],['2026-12','2026-12'],['2026-13',''],['0月',''],['2023-02-29',''],['2026-01junk',''],['2026-04-31','']])assert.equal(normMonth(v),expected);
});
test('Excel time on the last day stays in its month',()=>{
  const serial=(Date.UTC(2026,0,31)-Date.UTC(1899,11,30))/86400000+.9;
  assert.equal(normMonth(serial),'2026-01');
});
test('reject infinities, blanks and malformed amounts without discarding a real zero',()=>{
  for(const v of [Infinity,'1e309',' ', '1,2','50%','¥',false])assert.equal(parseNum(v),null);
  for(const [v,out] of [[0,0],['￥ 1,234.50',1234.5],['1.25e3',1250],['-3',-3]])assert.equal(parseNum(v),out);
});
