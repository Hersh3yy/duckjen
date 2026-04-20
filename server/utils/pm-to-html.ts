import type {
  ConditionalAttrs,
  ConditionalBranchData,
  ImageAttrs,
  ProseMirrorDoc,
  ProseMirrorMark,
  ProseMirrorNode,
  RenderContext,
  RepeatAttrs,
  SignatureAttrs,
  TemplateDocument,
  TokenAttrs,
} from '../../shared/types/prosemirror'
import { resolvePath } from './path-resolver'
import { applyFilters } from './filter-pipeline'
import { evaluateExpression } from './condition-evaluator'

interface WalkerOptions {
  previewMode?: boolean
  editMode?: boolean
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

/**
 * Converts a full template document (multi-page) into complete HTML.
 */
export function renderDocument(
  doc: TemplateDocument,
  context: RenderContext,
  css?: string,
  options?: WalkerOptions,
): string {
  const editableAttr = options?.editMode ? ' contenteditable="true"' : ''

  const pages = doc.pages.map((page) => {
    const bodyHtml = renderPmContent(page.pm, context, options)
    return `<div class="page" id="page-${escapeHtml(page.id)}" data-page-id="${escapeHtml(page.id)}"${editableAttr}>${bodyHtml}</div>`
  })

  return wrapHtml(pages.join('\n'), css, options)
}

/**
 * Renders ProseMirror doc content to an HTML string.
 */
export function renderPmContent(
  pmDoc: ProseMirrorDoc,
  context: RenderContext,
  options?: WalkerOptions,
): string {
  if (!pmDoc?.content) return ''
  return pmDoc.content.map(node => renderPmNode(node, context, options)).join('')
}

function renderPmNode(
  node: ProseMirrorNode,
  context: RenderContext,
  options?: WalkerOptions,
): string {
  if (!node?.type) return ''

  const attrs = node.attrs ?? {}
  const content = node.content ?? []

  switch (node.type) {
    case 'paragraph':
      return renderParagraph(attrs, content, context, options)
    case 'heading':
      return renderHeading(attrs, content, context, options)
    case 'bulletList':
    case 'orderedList':
      return renderList(node.type, attrs, content, context, options)
    case 'table':
      return renderTable(attrs, content, context, options)
    case 'image':
      return renderImage(attrs, context, options)
    case 'signature':
      return renderSignature(attrs, context, options)
    case 'pageBreak':
      return '<div class="page-break" style="break-after: page; page-break-after: always;"></div>'
    case 'horizontalRule':
      return '<div class="block-horizontal-rule"><hr></div>'
    case 'repeat':
      return renderRepeat(attrs, content, context, options)
    case 'text':
      return applyMarks(node.text ?? '', node.marks ?? [])
    case 'token':
      return resolveToken(attrs as unknown as TokenAttrs, context, options)
    case 'hardBreak':
      return '<br>'
    case 'conditional':
    case 'conditionalBlock':
      return renderConditional(attrs, content, context, options)
    default:
      return ''
  }
}

function renderInlineContent(
  content: readonly ProseMirrorNode[],
  context: RenderContext,
  options?: WalkerOptions,
): string {
  return content.map((node) => {
    if (node.type === 'conditional' || node.type === 'conditionalBlock') {
      return renderConditional(node.attrs ?? {}, node.content ?? [], context, options, true)
    }
    return renderPmNode(node, context, options)
  }).join('')
}

function renderParagraph(
  attrs: Record<string, unknown>,
  content: readonly ProseMirrorNode[],
  context: RenderContext,
  options?: WalkerOptions,
): string {
  const variant = (attrs.variant as string) ?? 'paragraph'
  const align = (attrs.textAlign as string) ?? 'left'
  const text = renderInlineContent(content, context, options)

  const plainText = text.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, '').trim()
  const isEmpty = plainText === ''
  const emptyClass = isEmpty ? ' is-empty' : ''

  return `<div class="block-text variant-${escapeHtml(variant)} text-${escapeHtml(align)}${emptyClass}" style="text-align: ${escapeHtml(align)};">${text}</div>`
}

function renderHeading(
  attrs: Record<string, unknown>,
  content: readonly ProseMirrorNode[],
  context: RenderContext,
  options?: WalkerOptions,
): string {
  const level = Number(attrs.level ?? 1)
  const align = (attrs.textAlign as string) ?? 'left'
  const variant = level === 1 ? 'h1' : 'h2'
  const text = renderInlineContent(content, context, options)

  return `<h${level} class="block-text variant-${variant} text-${escapeHtml(align)}" style="text-align: ${escapeHtml(align)};">${text}</h${level}>`
}

function renderList(
  type: string,
  attrs: Record<string, unknown>,
  content: readonly ProseMirrorNode[],
  context: RenderContext,
  options?: WalkerOptions,
): string {
  const listStyle = (attrs.list_style as string) ?? (type === 'orderedList' ? 'decimal' : 'bullet')
  const start = Number(attrs.start ?? 1)
  const startAttr = type === 'orderedList' && start > 1 ? ` start="${start}"` : ''

  const items = content
    .filter(n => n.type === 'listItem')
    .map((item) => {
      const inner = (item.content ?? []).map(child => renderPmNode(child, context, options)).join('')
      return `<li class="list-item-content">${inner}</li>`
    })
    .join('')

  const tag = type === 'orderedList' ? 'ol' : 'ul'
  return `<div class="block-list"><${tag} class="list-${escapeHtml(listStyle)}"${startAttr}>${items}</${tag}></div>`
}

function renderTable(
  attrs: Record<string, unknown>,
  content: readonly ProseMirrorNode[],
  context: RenderContext,
  options?: WalkerOptions,
): string {
  const tablePreset = (attrs.table_preset as string) ?? 'default'
  const rows = content.filter(n => n.type === 'tableRow')

  const colWidths: (number | null)[] = []
  let headerEnabled = false
  const headerCells: string[] = []
  const bodyRows: string[] = []

  if (rows.length > 0) {
    const firstRow = rows[0]!
    const firstRowCells = firstRow.content ?? []
    const isHeaderRow = firstRowCells.every(c => c.type === 'tableHeader')

    if (isHeaderRow) {
      headerEnabled = true
    }

    for (const cell of firstRowCells) {
      const cellAttrs = cell.attrs ?? {}
      const cw = cellAttrs.colwidth as number[] | null
      const colspan = Math.max(1, Number(cellAttrs.colspan ?? 1))
      if (Array.isArray(cw)) {
        for (let i = 0; i < colspan; i++) {
          colWidths.push(cw[i] != null ? Number(cw[i]) : null)
        }
      }
      else {
        for (let i = 0; i < colspan; i++) {
          colWidths.push(null)
        }
      }
    }
  }

  for (let rowIdx = 0; rowIdx < rows.length; rowIdx++) {
    const row = rows[rowIdx]!
    const cells = row.content ?? []

    if (rowIdx === 0 && headerEnabled) {
      for (const cell of cells) {
        const cellAttrs = cell.attrs ?? {}
        const colspan = Math.max(1, Number(cellAttrs.colspan ?? 1))
        const rowspan = Math.max(1, Number(cellAttrs.rowspan ?? 1))
        const html = (cell.content ?? []).map(child => renderPmNode(child, context, options)).join('')
        let attrStr = ''
        if (colspan > 1) attrStr += ` colspan="${colspan}"`
        if (rowspan > 1) attrStr += ` rowspan="${rowspan}"`
        headerCells.push(`<th${attrStr}>${html}</th>`)
      }
      continue
    }

    const cellsHtml = cells.map((cell) => {
      const cellAttrs = cell.attrs ?? {}
      const colspan = Math.max(1, Number(cellAttrs.colspan ?? 1))
      const rowspan = Math.max(1, Number(cellAttrs.rowspan ?? 1))
      const isHeader = cell.type === 'tableHeader'
      const tag = isHeader ? 'th' : 'td'
      const html = (cell.content ?? []).map(child => renderPmNode(child, context, options)).join('')
      let attrStr = ''
      if (colspan > 1) attrStr += ` colspan="${colspan}"`
      if (rowspan > 1) attrStr += ` rowspan="${rowspan}"`
      return `<${tag}${attrStr}>${html}</${tag}>`
    }).join('')

    bodyRows.push(`<tr>${cellsHtml}</tr>`)
  }

  const hasColWidths = colWidths.some(w => w !== null && w > 0)
  const tableStyle = hasColWidths ? ' style="table-layout: fixed; width: 100%;"' : ''
  let colgroup = ''
  if (hasColWidths) {
    const cols = colWidths.map(w =>
      w !== null && w > 0 ? `<col style="width: ${w}px;">` : '<col>',
    ).join('')
    colgroup = `<colgroup>${cols}</colgroup>`
  }

  let thead = ''
  if (headerEnabled && headerCells.length > 0) {
    thead = `<thead><tr>${headerCells.join('')}</tr></thead>`
  }

  return `<div class="block-table table-${escapeHtml(tablePreset)}"><table${tableStyle}>${colgroup}${thead}<tbody>${bodyRows.join('')}</tbody></table></div>`
}

function renderRepeat(
  attrs: Record<string, unknown>,
  content: readonly ProseMirrorNode[],
  context: RenderContext,
  options?: WalkerOptions,
): string {
  const repeatAttrs = attrs as unknown as RepeatAttrs
  const collectionExpr = repeatAttrs.collection_expr ?? ''
  const itemAlias = repeatAttrs.item_alias ?? 'item'
  const previewCount = options?.previewMode ? (repeatAttrs.preview_count ?? 0) : 0

  const collection = resolvePath(collectionExpr, context)
  if (!Array.isArray(collection) && !isIterable(collection)) {
    return ''
  }

  const items = Array.isArray(collection) ? collection : Array.from(collection as Iterable<unknown>)

  if ((repeatAttrs.render_mode ?? null) === 'text_list') {
    return renderRepeatAsTextList(items, repeatAttrs, context)
  }

  const count = items.length
  const max = previewCount > 0 ? Math.min(count, previewCount) : count
  const sliced = items.slice(0, max)

  let output = ''
  for (let index = 0; index < sliced.length; index++) {
    const subContext: RenderContext = {
      ...context,
      [itemAlias]: sliced[index],
      index,
      count,
    }
    for (const node of content) {
      output += renderPmNode(node, subContext, options)
    }
  }

  return output
}

function renderRepeatAsTextList(
  items: unknown[],
  attrs: RepeatAttrs,
  context: RenderContext,
): string {
  let values: unknown[] = items
  if (attrs.pluck_field) {
    values = items.map((item) => {
      if (typeof item === 'object' && item !== null) {
        return (item as Record<string, unknown>)[attrs.pluck_field!]
      }
      return item
    })
  }

  const strings = values.map(v => String(v ?? ''))
  const joined = attrs.join_style === 'join_nl'
    ? joinNl(strings)
    : strings.join(', ')

  return `<div class="block-text variant-paragraph text-left" style="text-align: left;">${escapeHtml(joined)}</div>`
}

function joinNl(items: string[]): string {
  if (items.length === 0) return ''
  if (items.length === 1) return items[0]!
  return `${items.slice(0, -1).join(', ')} en ${items.at(-1)}`
}

function renderConditional(
  attrs: Record<string, unknown>,
  content: readonly ProseMirrorNode[],
  context: RenderContext,
  options?: WalkerOptions,
  forceInline = false,
): string {
  const condAttrs = attrs as unknown as ConditionalAttrs
  const branchesJson = condAttrs.branches_json ?? null

  if (branchesJson) {
    const branches: ConditionalBranchData[] = typeof branchesJson === 'string'
      ? JSON.parse(branchesJson)
      : branchesJson

    if (!Array.isArray(branches)) return ''

    for (const branch of branches) {
      if (branch.type === 'else') {
        const contentPm = branch.contentPm ?? { type: 'doc' as const, content: [] }
        return forceInline
          ? renderInlineFromDoc(contentPm, context, options)
          : renderPmContent(contentPm, context, options)
      }
      const expr = branch.expr ?? ''
      if (expr && evaluateExpression(expr, context)) {
        const contentPm = branch.contentPm ?? { type: 'doc' as const, content: [] }
        return forceInline
          ? renderInlineFromDoc(contentPm, context, options)
          : renderPmContent(contentPm, context, options)
      }
    }

    return ''
  }

  for (const node of content) {
    if (node.type !== 'conditionalBranch') continue

    const branchAttrs = node.attrs ?? {}
    const branchType = (branchAttrs.branchType as string) ?? 'if'

    if (branchType === 'else') {
      return renderBranchContent(node, context, options, forceInline)
    }

    const expr = (branchAttrs.expr as string) ?? ''
    if (expr && evaluateExpression(expr, context)) {
      return renderBranchContent(node, context, options, forceInline)
    }
  }

  return ''
}

function renderBranchContent(
  node: ProseMirrorNode,
  context: RenderContext,
  options?: WalkerOptions,
  forceInline = false,
): string {
  const children = node.content ?? []
  if (forceInline) {
    return children.map(child => renderInlineContent(child.content ?? [], context, options)).join('')
  }
  return children.map(child => renderPmNode(child, context, options)).join('')
}

function renderInlineFromDoc(
  doc: ProseMirrorDoc,
  context: RenderContext,
  options?: WalkerOptions,
): string {
  if (!doc.content) return ''
  return doc.content.map((node) => {
    if (node.type === 'paragraph' || node.type === 'heading') {
      return renderInlineContent(node.content ?? [], context, options)
    }
    return renderPmNode(node, context, options)
  }).join('')
}

function resolveToken(
  attrs: TokenAttrs,
  context: RenderContext,
  options?: WalkerOptions,
): string {
  const expression = attrs.expr ?? ''
  if (!expression) return ''

  if (options?.editMode) {
    return renderTokenBadge(attrs)
  }

  const parts = expression.split('|')
  const path = (parts[0] ?? '').trim()
  const pipeline = parts.slice(1).join('|').trim()

  let value = resolvePath(path, context)

  if (value === null || value === undefined) {
    return renderTokenFallback(attrs)
  }

  if (typeof value === 'string' && value.trim() === '') {
    return ''
  }

  if (attrs.value_type === 'html' && typeof value === 'string') {
    return value
  }

  if (pipeline) {
    value = applyFilters(value, pipeline)
  }

  if (value === null || value === undefined) return ''

  const str = String(value)
  return applyTokenMarks(escapeHtml(str), attrs)
}

function renderTokenBadge(attrs: TokenAttrs): string {
  const label = attrs.label || attrs.expr || ''
  const expr = attrs.expr || ''
  const valueType = attrs.value_type || ''
  const isSmart = expr.startsWith('smart.')
  const bg = isSmart ? 'background:rgba(255,193,7,0.18);border-color:rgba(255,193,7,0.55);' : 'background:rgba(137,182,226,0.18);border-color:rgba(137,182,226,0.55);'
  const smartIcon = isSmart ? '<span style="margin-right:2px;">&#9889;</span>' : ''
  const dataAttrs = `data-token-expr="${escapeHtml(expr)}" data-token-type="${escapeHtml(valueType)}" data-token-bold="${attrs.bold ?? false}" data-token-italic="${attrs.italic ?? false}" data-token-underline="${attrs.underline ?? false}"`
  const onclick = `onclick="window.parent.postMessage({type:'token-click',expr:'${escapeHtml(expr)}',valueType:'${escapeHtml(valueType)}',label:'${escapeHtml(label)}',bold:${attrs.bold ?? false},italic:${attrs.italic ?? false},underline:${attrs.underline ?? false},strike:${attrs.strike ?? false}},'*')"`

  return `<span class="token-badge" ${dataAttrs} ${onclick} style="display:inline-flex;align-items:center;gap:3px;${bg}border:1px solid;border-radius:999px;padding:2px 8px;font-size:12px;font-weight:900;font-family:inherit;white-space:nowrap;vertical-align:baseline;cursor:pointer;color:rgba(0,0,0,0.78);line-height:1.2;user-select:all;">${smartIcon}${escapeHtml(label)}</span>`
}

function renderTokenFallback(attrs: TokenAttrs): string {
  const label = attrs.label ?? attrs.expr ?? ''
  return `<span class="token-placeholder" style="background: #fef3c7; padding: 1px 4px; border-radius: 2px; font-size: 11px; color: #92400e;">{{ ${escapeHtml(label)} }}</span>`
}

function applyTokenMarks(html: string, attrs: TokenAttrs): string {
  let result = html
  if (attrs.bold) result = `<strong>${result}</strong>`
  if (attrs.italic) result = `<em>${result}</em>`
  if (attrs.underline) result = `<u>${result}</u>`
  if (attrs.strike) result = `<strike>${result}</strike>`
  if (attrs.superscript) result = `<sup>${result}</sup>`
  if (attrs.subscript) result = `<sub>${result}</sub>`
  return result
}

function applyMarks(text: string, marks: readonly ProseMirrorMark[]): string {
  let html = escapeHtml(text)
  html = html.replace(/&amp;nbsp;/g, '&nbsp;')

  for (const mark of marks) {
    const markAttrs = mark.attrs ?? {}
    switch (mark.type) {
      case 'bold':
        html = `<strong>${html}</strong>`
        break
      case 'italic':
        html = `<em>${html}</em>`
        break
      case 'underline':
        html = `<u>${html}</u>`
        break
      case 'strike':
        html = `<strike>${html}</strike>`
        break
      case 'superscript':
        html = `<sup>${html}</sup>`
        break
      case 'subscript':
        html = `<sub>${html}</sub>`
        break
      case 'link': {
        const href = escapeHtml(String(markAttrs.href ?? '#'))
        const target = markAttrs.target ? ` target="${escapeHtml(String(markAttrs.target))}"` : ''
        html = `<a href="${href}"${target}>${html}</a>`
        break
      }
      case 'textStyle': {
        const fontSize = markAttrs.fontSize as string | undefined
        if (fontSize) {
          html = `<span style="font-size: ${escapeHtml(fontSize)}">${html}</span>`
        }
        break
      }
    }
  }

  return html
}

function renderSignature(
  attrs: Record<string, unknown>,
  context: RenderContext,
  options?: WalkerOptions,
): string {
  const sigAttrs = attrs as unknown as SignatureAttrs
  const columns = sigAttrs.columns ?? 2
  const showDate = sigAttrs.show_date !== false
  const showDottedLine = sigAttrs.show_dotted_line !== false
  const nameExprs = sigAttrs.name_exprs ?? []
  const subtitleExprs = sigAttrs.subtitle_exprs ?? []
  const footerExprs = sigAttrs.footer_exprs ?? []
  const privateText = sigAttrs.private_text ?? ''

  let boxes = ''
  for (let i = 0; i < columns; i++) {
    let dateHtml = ''
    if (showDate) {
      dateHtml = `<div class="signature-date"><span class="signature-date-label">Datum:</span> <span class="signature-date-blank">&nbsp;</span></div>`
    }

    let nameHtml = ''
    if (nameExprs[i]) {
      const resolved = resolveToken({ expr: nameExprs[i]! } as TokenAttrs, context, options)
      nameHtml = `<div class="signature-name">${resolved || '&nbsp;'}</div>`
    }

    let subtitleHtml = ''
    if (subtitleExprs[i]) {
      const resolved = resolveToken({ expr: subtitleExprs[i]! } as TokenAttrs, context, options)
      subtitleHtml = `<div class="signature-subtitle">${resolved || '&nbsp;'}</div>`
    }

    const signingArea = `<div class="signature-signing-area"><div class="signature-signing-space"></div></div>`

    let dottedLine = ''
    if (showDottedLine) {
      dottedLine = '<div class="signature-dotted-line">…………………………</div>'
    }

    let footerHtml = ''
    if (footerExprs[i]) {
      const resolved = resolveToken({ expr: footerExprs[i]! } as TokenAttrs, context, options)
      footerHtml = `<div class="signature-footer">${resolved || '&nbsp;'}</div>`
    }

    let privateHtml = ''
    if (privateText) {
      privateHtml = `<div class="signature-private-text">${escapeHtml(privateText)}</div>`
    }

    boxes += `<div class="signature-box">${dateHtml}${nameHtml}${subtitleHtml}${signingArea}${dottedLine}${footerHtml}${privateHtml}</div>`
  }

  return `<div class="signature-row signature-row--cols-${columns}">${boxes}</div>`
}

function renderImage(
  attrs: Record<string, unknown>,
  context: RenderContext,
  _options?: WalkerOptions,
): string {
  const imgAttrs = attrs as unknown as ImageAttrs
  let src = imgAttrs.src ?? ''

  if (!src && imgAttrs.src_expr) {
    const resolved = resolvePath(imgAttrs.src_expr, context)
    src = resolved ? String(resolved) : ''
  }

  if (!src) {
    return '<div class="block-image"><div class="image-frame" style="width: 100%; height: 120px; background: #f3f4f6; display: flex; align-items: center; justify-content: center; color: #9ca3af; font-size: 12px;">[Image placeholder]</div></div>'
  }

  const alt = escapeHtml(imgAttrs.alt ?? '')
  const align = imgAttrs.align ?? 'left'
  const preset = imgAttrs.preset ?? 'default'
  const isInline = imgAttrs.inline ?? false

  const width = imgAttrs.width && imgAttrs.width > 0 ? `width: ${Math.min(imgAttrs.width, 650)}px` : 'width: 100%'
  const frameStyle = `${width}; max-width: 100%; display: inline-block; box-sizing: border-box;`
  const imgStyle = 'max-width: 100%; height: auto; display: block;'

  const inlineClass = isInline ? ` is-inline wrap-${imgAttrs.wrap_float ?? 'left'}` : ''
  const captionHtml = imgAttrs.caption ? `<div class="image-caption">${escapeHtml(imgAttrs.caption)}</div>` : ''

  return `<div class="block-image text-${escapeHtml(align)} image-${escapeHtml(preset)}${inlineClass}"><div class="image-frame" style="${frameStyle}"><img src="${escapeHtml(src)}" alt="${alt}" class="image-img" style="${imgStyle}"></div>${captionHtml}</div>`
}

function wrapHtml(body: string, css?: string, options?: WalkerOptions): string {
  const cssBlock = css ? `<style>${css}</style>` : ''

  const documentStyles = `<style>
@page { size: A4; margin: 20mm; }
body {
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  -webkit-print-color-adjust: exact;
  color: #000;
}
@media screen {
  body { background: #e0e0e0; padding: 20px; }
  .page {
    position: relative;
    width: 210mm;
    min-height: 297mm;
    padding: calc(20mm + 50px) 20mm 30mm 20mm;
    margin: 0 auto 20px;
    background: white;
    box-sizing: border-box;
    overflow: hidden;
    box-shadow: 0 0 10px rgba(0,0,0,0.1);
  }
}
@media print {
  body { background: none; padding: 0; }
  .page {
    position: relative;
    width: auto;
    min-height: 0;
    padding: 0;
    margin: 0;
    background: white;
    box-sizing: border-box;
    overflow: visible;
    box-shadow: none;
  }
  .page + .page { break-before: page; page-break-before: always; }
}
.page { display: block !important; }
.page .block-text, .page .block-list, .page .block-table, .page .block-signature, .page .block-image { display: block; }
.page ul, .page ol { display: block; }
.page li { display: list-item; }
.page table { display: table !important; width: 100% !important; border-collapse: collapse !important; }
.page thead { display: table-header-group !important; }
.page tbody { display: table-row-group !important; }
.page tr { display: table-row !important; break-inside: avoid; page-break-inside: avoid; }
.page th, .page td { display: table-cell !important; vertical-align: top !important; }
${options?.editMode
    ? `.page[contenteditable="true"]:focus { outline: 2px solid #3b82f6; outline-offset: -2px; }
.page[contenteditable="true"] .token-badge { cursor: pointer; }
.page[contenteditable="true"] .token-badge:hover { filter: brightness(0.95); box-shadow: 0 0 0 2px rgba(59,130,246,0.3); }`
    : ''}
</style>`

  return `<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
${documentStyles}
${cssBlock}
</head>
<body>
${body}
</body>
</html>`
}

function isIterable(value: unknown): value is Iterable<unknown> {
  return value !== null
    && value !== undefined
    && typeof value === 'object'
    && Symbol.iterator in (value as object)
}
