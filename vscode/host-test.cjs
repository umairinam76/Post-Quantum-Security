const vscode = require('vscode')
const assert = require('node:assert/strict')
exports.run = async () => {
  const run = id => vscode.commands.executeCommand('pqstamp.'+id)
  assert.equal(await run('demo'),true)
  const doc = await vscode.workspace.openTextDocument({content:'unsaved sample'})
  await vscode.window.showTextDocument(doc)
  assert.equal(await run('verify'),false)
  console.log('PQStamp activation, offline demo and unsaved file check passed')
}
