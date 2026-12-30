// Run only against the trusted workflow in this directory. No network calls.
const assert = require('node:assert/strict')
const { test } = require('node:test')
const workflow = require('./PQStamp-release-review.json')
const [validate, compare] = workflow.nodes.filter(n=>n.type.endsWith('.code')).map(n=>new Function('$input',n.parameters.jsCode))
const [baseline,current]=workflow.nodes.find(n=>n.type.endsWith('formTrigger')).parameters.formFields.values.map(x=>JSON.parse(x.defaultValue))
function run(a,b){
  const input=json=>({first:()=>({json})})
  const {json}=validate(input({Baseline:JSON.stringify(a),Current:JSON.stringify(b)}))[0]
  return json.valid?compare(input(json))[0].json.rows:null
}
test('two additions, one carried task and one possible removal',()=>assert.deepEqual(run(baseline,current).map(t=>t.change).sort(),['added','added','carried','verify_removal']))
test('warning on either side blocks removal',()=>{for(const [a,b] of [[{...baseline,warnings:['example']},current],[baseline,{...current,warnings:['example']}]])assert(run(a,b).some(r=>r.change==='unknown'))})
test('missing input creates a coverage task',()=>{
 const rows=run(baseline,{...current,inputs:['package.json','crypto.json']})
 assert.deepEqual(rows.filter(r=>['coverage_gap','unknown'].includes(r.change)).map(r=>r.change),['coverage_gap','unknown'])
})
test('reject false counts, unsupported schemas, missing sources, malformed and oversized input',()=>{
 for(const x of [{reviewCount:1},{schemaVersion:2},{inputs:[]},{inputs:['crypto.json']},{warnings:[0]},{warnings:['a'.repeat(100001)]},{findings:Array(501).fill(current.findings[0])}])assert.equal(run(baseline,{...current,...x}),null)
 assert.equal(validate({first:()=>({json:{Baseline:'{'}})})[0].json.valid,false)
})
test('collapse duplicates and refuse contradictory priority',()=>{
 const c=structuredClone(current);c.findings.push({...c.findings[0]});c.reviewCount++
 assert.equal(run(baseline,c).length,4);c.findings.at(-1).priority='plan';assert.equal(run(baseline,c),null)
})
test('priorities change and pending work carries over',()=>{
 const c=structuredClone(current);c.findings[0].priority='plan'
 assert.equal(run(baseline,c).find(x=>x.component==='jose').change,'priority_changed')
})
test('reject unexpected labels and never export usage or warnings',()=>{
 const c=structuredClone(current);c.findings[0].item='=BAD';assert.equal(run(baseline,c),null)
 c.findings[0].item='@auth/core';c.findings[0].usage='private';c.warnings=['private']
 const rows=run(baseline,c);assert(!JSON.stringify(rows).includes('private'));assert(rows.some(x=>x.component==='npm:@auth/core'))
})
test('empty reports still emit a receipt',()=>{
 const empty={...baseline,findings:[],reviewCount:0};assert.equal(run(empty,empty)[0].change,'no_pending_changes')
})
