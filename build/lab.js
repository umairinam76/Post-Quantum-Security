import {ml_dsa65} from '@noble/post-quantum/ml-dsa.js'
import fixture from './fixture.json'
const byId=id=>document.getElementById(id)
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
const key=bytes(fixture.key),sig=bytes(fixture.signature),field=byId('input')
const encode=()=>new TextEncoder().encode(field.value)
function result(type,icon,title,detail){
  byId('verdict').className=type
  byId('verdict').firstElementChild.textContent=icon
  byId('status').textContent=title
  byId('why').textContent=detail
  byId('size').textContent=encode().length+' bytes'
}
function check(){
  try {
    if(ml_dsa65.verify(sig,encode(),key)) result('ok','✓','Signature verified','These bytes match the signed policy.')
    else result('no','×','Signature rejected','The bytes changed. Block this policy.')
  } catch {result('no','!','Verification unavailable','Do not load this file.')}
}
function changed(){result('wait','?','Change detected','Verify again before using this policy.')}
field.oninput=changed
byId('edit').onclick=()=>{field.value='{"refunds":"automatic"}';changed();byId('verify').focus()}
byId('reset').onclick=()=>{field.value=fixture.message;check()}
byId('verify').onclick=check
byId('edit').disabled=byId('verify').disabled=false
check()
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{
  try {await navigator.clipboard.writeText(b.dataset.copy);b.textContent='Copied'}
  catch {const r=document.createRange();r.selectNodeContents(b.previousElementSibling.lastChild);const s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent='Select'}
  setTimeout(()=>b.textContent='Copy',1800)
})
