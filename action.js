'use strict'
const path = require('node:path')
const fs = require('node:fs')
const {audit,format} = require('./audit.js')

// Do not run shell commands or resolve modules from the checked-out project.
function project(workspace, directory) {
  if (!workspace || !path.isAbsolute(workspace) || !directory ||
      directory.includes(':') || /^(?:[\\/]|[A-Za-z]:)/.test(directory))
    throw Error('Invalid workspace or relative directory')
  let current = fs.realpathSync(workspace)
  for (const segment of directory.split(/[\\/]/)) {
    if (!segment || segment === '.') continue
    if (segment === '..' || /[. ]$/.test(segment)) throw Error('Invalid directory segment')
    current = path.join(current,segment)
    if (!fs.lstatSync(current).isDirectory()) throw Error('Expected unlinked directory')
  }
  return current
}
try {
  const env = process.env
  const strict = env['INPUT_FAIL-ON-REVIEW'] ?? 'false'
  if (strict !== 'true' && strict !== 'false') throw Error('Invalid input')
  const result = audit(project(env.GITHUB_WORKSPACE,env.INPUT_DIRECTORY ?? '.'))
  const text = format(result)
  const fields = [
    'review-count='+result.reviewCount,
    'warning-count='+result.warnings.length,
    'report='+JSON.stringify(result)
  ]
  fs.appendFileSync(env.GITHUB_OUTPUT, fields.join('\n')+'\n')
  fs.appendFileSync(env.GITHUB_STEP_SUMMARY,'## PQStamp migration inventory\n\n    '+text.replaceAll('\n','\n    ')+'\n')
  console.log(text)
  if (strict === 'true' && (result.reviewCount || result.warnings.length)) process.exitCode = 1
} catch {
  console.error('PQStamp could not read the project or write its report. Check the workspace, directory, JSON inputs and runner output files.')
  process.exitCode = 2
}
