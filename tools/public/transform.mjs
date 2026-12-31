// Change literal expressions only. Property keys, tagged templates, worker
// closures and method names are part of the game's runtime interfaces.
import {parseAst} from 'rollup/parseAst'

function numericTree(node) {
  if (!node) return false
  if (node.type === 'ArrayExpression') return node.elements.every(numericTree)
  if (node.type === 'UnaryExpression' && node.operator === '-') node = node.argument
  return node.type === 'Literal' && typeof node.value === 'number' && Number.isFinite(node.value)
}

export function protectExpressions(source, media) {
  const strings = new Map()
  const edits = []
  const audioImports = new Set()
  const table = value => {
    if (!strings.has(value)) strings.set(value, strings.size)
    return '__gdutText[' + strings.get(value) + ']'
  }
  // Mediabunny serializes these functions with .toString() into independent
  // Workers. They cannot refer to a table in the parent document.
  const worker = [...source.matchAll(/\bself\.(?:addEventListener|onmessage|postMessage)\b/g)].map(m => m.index)
  function visit(node, parent) {
    if (!node?.type) return
    const {type, start, end} = node
    if (worker.some(i => start <= i && i < end) && /Function/.test(type)) return
    if ((parent?.key === node && !parent.computed) || parent?.directive) return
    // Vite inlines the URL argument. esbuild puts the same audio data in
    // a variable. Keep lazy playlist entries as objects in both formats.
    if (type === 'VariableDeclarator' && node.id.type === 'Identifier' &&
        typeof node.init?.value === 'string' && node.init.value.startsWith('data:audio/'))
      audioImports.add(node.id.name)
    if (type === 'MemberExpression' && node.property.name === 'href' &&
        node.object.type === 'NewExpression' && node.object.callee.name === 'URL' &&
        parent.type === 'Property' && parent.key.name === 'src') {
      const arg = node.object.arguments[0]
      if (audioImports.has(arg?.name) || (typeof arg?.value === 'string' && arg.value.startsWith('data:audio/'))) {
        edits.push({start, end, code:arg.name || media(arg.value) || table(arg.value)})
        return
      }
    }
    let value
    if (type === 'Literal' && typeof node.value === 'string') value = node.value
    if (type === 'TemplateLiteral' && !node.expressions.length && parent.type !== 'TaggedTemplateExpression') {
      value = node.quasis[0].value.cooked
    }
    if (typeof value === 'string') {
      if (value.length < 4) return
      const replace = value.startsWith('data:') ? media(value) : null
      edits.push({start, end, code: replace || table(value)})
      return
    }
    // Move large static coordinate arrays into the pack. Parse afresh to
    // preserve distinct mutable arrays on repeated calls.
    if (type === 'ArrayExpression' && end - start >= 400 && numericTree(node)) {
      const raw = source.slice(start, end)
      try {
        JSON.parse(raw)
        edits.push({start, end, code:'JSON.parse(' + table(raw) + ')'})
        return
      } catch { /* Hex literals and JS-only numbers stay in the bundle. */ }
    }
    for (const child of Object.values(node)) {
      if (Array.isArray(child)) {
        for (const item of child) visit(item, node)
      } else if (child?.type) visit(child, node)
    }
  }
  visit(parseAst(source))
  const parts = []
  let cursor = 0
  for (const {start, end, code} of edits.sort((a,b) => a.start - b.start)) {
    if (start < cursor) throw Error('Overlapping JS expressions')
    parts.push(source.slice(cursor, start), '(' + code + ')')
    cursor = end
  }
  parts.push(source.slice(cursor))
  return {source:parts.join(''), strings:[...strings.keys()]}
}
