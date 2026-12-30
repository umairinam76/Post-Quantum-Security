'use strict'
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const { runInNewContext } = require('node:vm')
const flow = require('./PQStamp-inventory.json')

// Only run the two reviewed Code nodes in this repository. Reports are input data.
const run = (n,items=[]) => JSON.parse(JSON.stringify(runInNewContext(
  '(function(){'+flow.nodes[n].parameters.jsCode+'})()',
  {$input:{all:()=>items}}, {timeout:1000}
)))
const sample = run(1)[0].json
const summarize = (...reports) => run(2,reports.map(json=>({json})))
test('manual workflow returns only summary counts and flags',()=>{
  assert.equal(flow.active,false)
  assert.deepEqual(summarize(sample)[0].json,{
    plan:0,confirm:3,validate:0,record:0,reviewCount:3,
    warningCount:0,coverageMissing:false,needsReview:true
  })
})
test('CLI report, warning, missing coverage and empty review queue stay separate',()=>{
  const cli=JSON.parse(execFileSync(process.execPath,[require.resolve('../cli.js'),'audit',require('node:path').resolve(__dirname,'..'),'--json']))
  const clean={schemaVersion:1,inputs:['package.json'],findings:[],warnings:[],reviewCount:0}
  const rows=summarize(cli,{...clean,warnings:['incomplete']},{...clean,inputs:[]},clean)
  assert.equal(rows[0].json.validate,1)
  assert.deepEqual(rows.map(row=>row.json.needsReview),[true,true,true,false])
  assert.deepEqual(rows.map(row=>row.pairedItem.item),[0,1,2,3])
})
test('malformed and inconsistent reports stop the workflow',()=>{
  for (const change of [{schemaVersion:2},{reviewCount:0},{warnings:null},{findings:[{priority:'constructor'}]}])
    assert.throws(()=>summarize({...sample,...change}),/Expected PQStamp/)
})

test('routing template uses the reviewed logic and connects both manual destinations',()=>{
  const routed = require('./PQStamp-review-routing.json')
  const byName = name => routed.nodes.find(n=>n.name===name)
  assert.equal(routed.active,false)
  assert.deepEqual(JSON.parse(byName('Sample PQStamp report').parameters.jsonOutput),sample)
  assert.equal(byName('Summarize for review').parameters.jsCode,flow.nodes[2].parameters.jsCode)
  assert.equal(byName('Needs human review?').parameters.conditions.conditions[0].leftValue,'={{ $json.needsReview }}')
  assert.deepEqual(routed.connections['Needs human review?'].main.map(path=>path[0].node),['Queue for human review','Record summary only'])
  assert.equal(routed.nodes.some(n=>n.credentials),false)
})
