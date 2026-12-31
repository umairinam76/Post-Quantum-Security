'use strict'
const vscode = require('vscode')
const { verifyFile, demo } = require('./verify.cjs')
const path = require('node:path')

exports.activate = function (context) {
  const win = vscode.window
  const log = win.createOutputChannel('PQStamp')
  const message = text => { log.clear(); log.appendLine(text); log.show(true) }
  function register(name, callback) {
    context.subscriptions.push(vscode.commands.registerCommand('pqstamp.' + name, callback))
  }
  context.subscriptions.push(log)
  register('demo', () => {
    try {
      message(['PQStamp  /  ML-DSA-65  /  offline sample','',...demo(),'',
        'Both checks used the original signature. Your app still enforces permissions and freshness.'].join('\n'))
      return true
    } catch {
      win.showErrorMessage('PQStamp demo failed. Do not rely on this installation.')
      return false
    }
  })
  register('verify', async () => {
    const doc = win.activeTextEditor?.document
    if (!doc || doc.uri.scheme !== 'file' || doc.uri.authority || doc.isDirty || !vscode.workspace.isTrusted) {
      win.showWarningMessage('PQStamp needs a saved local file in a trusted window.')
      return false
    }
    const version = doc.version
    const selected = await win.showOpenDialog({canSelectMany:false,canSelectFolders:false,
      title:'Select your independently trusted ML-DSA-65 public key',openLabel:'Verify with Public Key',
      filters:{'Public PEM key':['pem']}})
    if (!selected) return
    const key = selected[0]
    const file = doc.uri.fsPath
    if (key.scheme !== 'file' || key.authority || [file,key.fsPath].some(p => p.startsWith('\\\\'))) {
      win.showWarningMessage('Use local files only.')
      return false
    }
    try {
      const result = await verifyFile(file,key.fsPath)
      if (doc.isDirty || doc.isClosed || doc.version !== version || win.activeTextEditor?.document !== doc) {
        win.showWarningMessage('Editor changed. Save and run the check again.')
        return false
      }
      const label = JSON.stringify(path.basename(file).replace(/[\u202a-\u202e\u2066-\u2069]/g,'?'))
      message(['PQStamp  /  saved snapshot  /  ' + new Date().toISOString(), '',
        result.valid ? 'MATCH with the selected key' : 'REJECTED — signature mismatch',
        label + '  ·  ' + result.size + ' bytes', 'Key SHA-256 (SPKI DER)  ' + result.fingerprint,'',
        'Compare the fingerprint with a trusted source. Recheck after edits.',
        'This check does not establish permission or freshness.'].join('\n'))
      return result.valid
    } catch (err) {
      message('NO RESULT — verification could not finish. Do not rely on this file.')
      win.showErrorMessage(err.code === 'ENOENT' ? 'PQStamp needs the saved file, its adjacent .sig and the selected public key.' :
        'PQStamp could not check the inputs. Use regular files, a raw .sig and a public ML-DSA-65 PEM. File limit 16 MiB.')
      return false
    }
  })
}
