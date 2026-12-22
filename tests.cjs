const plan = require('./public/engine.js');
const assert = require('node:assert/strict');
let cases=0, cheaper=0;
for(let n=4;n<=16;n++)for(let h=5;h<=12;h++)for(let r=0;r<=10;r++){
  const p=plan(n,h,r), b=plan(n,h,r,true);
  const costs=[];
  for(let i=0;i<=10;i++)if(10-i>=r && i<=n-4 && (h>=6 || !i))
    costs.push(60*n+80*(n-4-i)+(i?90+10*i:0));
  assert.equal(p.cost,Math.min(...costs));
  assert.equal(b.cost,costs[0]);
  assert.equal(p.move,costs.indexOf(p.cost));
  for(const v of [b,p]){
    assert.ok(v.eta<=h && v.stock[1][4]>=r);
    assert.equal(v.stock.reduce((s,row)=>s+row[4],0),54-n);
    assert.equal(v.local+v.transfer+v.express,v.cost);
    for (const [start,incoming,outgoing,sold,end] of v.stock)
      assert.equal(start+incoming-outgoing-sold,end);
  }
  if(p.cost<b.cost)cheaper++;
  cases++;
}
assert.equal(cheaper,693);
assert.equal(plan(12,8,4).saving,330);
assert.equal(plan(12,5,4).move,0);
assert.throws(()=>plan(17,8,4));
console.log(cases+' scenarios passed, '+cheaper+' cheaper transfers.');
