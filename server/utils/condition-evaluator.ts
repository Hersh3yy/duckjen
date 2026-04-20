import jsep from 'jsep'
import { resolvePath } from './path-resolver'

/**
 * Safe expression evaluator using jsep AST parsing.
 * Replaces PHP eval() with a sandboxed approach.
 * Supports: ==, !=, >, >=, <, <=, &&, ||, !, contains(), starts_with()
 */
export function evaluateExpression(expr: string, context: Record<string, unknown>): boolean {
  if (!expr || !expr.trim()) return false

  try {
    const ast = jsep(expr.trim())
    return Boolean(evaluate(ast, context))
  }
  catch {
    return false
  }
}

function evaluate(node: jsep.Expression, ctx: Record<string, unknown>): unknown {
  switch (node.type) {
    case 'BinaryExpression':
      return evalBinary(node as jsep.BinaryExpression, ctx)

    case 'LogicalExpression':
      return evalLogical(node as jsep.LogicalExpression, ctx)

    case 'UnaryExpression':
      return evalUnary(node as jsep.UnaryExpression, ctx)

    case 'Identifier':
      return resolvePath((node as jsep.Identifier).name, ctx)

    case 'MemberExpression':
      return resolveMember(node as jsep.MemberExpression, ctx)

    case 'Literal':
      return (node as jsep.Literal).value

    case 'CallExpression':
      return evalCall(node as jsep.CallExpression, ctx)

    default:
      return undefined
  }
}

function evalBinary(node: jsep.BinaryExpression, ctx: Record<string, unknown>): unknown {
  const left = evaluate(node.left, ctx)
  const right = evaluate(node.right, ctx)

  switch (node.operator) {
    case '==': return left == right // eslint-disable-line eqeqeq
    case '!=': return left != right // eslint-disable-line eqeqeq
    case '===': return left === right
    case '!==': return left !== right
    case '>': return Number(left) > Number(right)
    case '>=': return Number(left) >= Number(right)
    case '<': return Number(left) < Number(right)
    case '<=': return Number(left) <= Number(right)
    default: return undefined
  }
}

function evalLogical(node: jsep.LogicalExpression, ctx: Record<string, unknown>): unknown {
  const left = evaluate(node.left, ctx)

  switch (node.operator) {
    case '&&': return left && evaluate(node.right, ctx)
    case '||': return left || evaluate(node.right, ctx)
    default: return undefined
  }
}

function evalUnary(node: jsep.UnaryExpression, ctx: Record<string, unknown>): unknown {
  const arg = evaluate(node.argument, ctx)
  if (node.operator === '!') return !arg
  if (node.operator === '-') return -Number(arg)
  return undefined
}

function resolveMember(node: jsep.MemberExpression, ctx: Record<string, unknown>): unknown {
  const path = memberToPath(node)
  return path ? resolvePath(path, ctx) : undefined
}

function memberToPath(node: jsep.MemberExpression): string | null {
  const parts: string[] = []
  let current: jsep.Expression = node

  while (current.type === 'MemberExpression') {
    const member = current as jsep.MemberExpression
    if (member.property.type === 'Identifier') {
      parts.unshift((member.property as jsep.Identifier).name)
    }
    else {
      return null
    }
    current = member.object
  }

  if (current.type === 'Identifier') {
    parts.unshift((current as jsep.Identifier).name)
    return parts.join('.')
  }

  return null
}

function evalCall(node: jsep.CallExpression, ctx: Record<string, unknown>): unknown {
  const callee = node.callee
  if (callee.type !== 'Identifier') return undefined

  const fnName = (callee as jsep.Identifier).name
  const args = node.arguments.map(arg => evaluate(arg, ctx))

  switch (fnName) {
    case 'contains':
      return String(args[0] ?? '').includes(String(args[1] ?? ''))
    case 'starts_with':
      return String(args[0] ?? '').startsWith(String(args[1] ?? ''))
    default:
      return undefined
  }
}
