import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { TemplateDocument } from '../../../shared/types/prosemirror'
import { renderDocument } from '../../utils/pm-to-html'
import { createDummyContext } from '../../utils/dummy-context'

export default defineEventHandler(async (event) => {
  const body = await readBody<{
    documentJson?: TemplateDocument
    slug?: string
    context?: Record<string, unknown>
    mode?: 'edit' | 'preview'
  }>(event)

  let doc: TemplateDocument

  if (body.documentJson) {
    doc = body.documentJson
  }
  else if (body.slug) {
    const filename = `${decodeURIComponent(body.slug)}.json`
    const templatesDir = resolve(process.cwd(), '..', 'json_templates')
    const filePath = resolve(templatesDir, filename)

    if (!filePath.startsWith(templatesDir)) {
      throw createError({ statusCode: 403, statusMessage: 'Path traversal denied' })
    }

    try {
      const raw = await readFile(filePath, 'utf-8')
      doc = JSON.parse(raw)
    }
    catch {
      throw createError({ statusCode: 404, statusMessage: `Template not found: ${filename}` })
    }
  }
  else {
    throw createError({ statusCode: 400, statusMessage: 'Provide documentJson or slug' })
  }

  const isEditMode = body.mode === 'edit'
  const context = isEditMode ? {} : (body.context ?? createDummyContext())

  const cssPath = resolve(process.cwd(), 'app', 'assets', 'css', 'pdf-content.css')
  let css = ''
  try {
    css = await readFile(cssPath, 'utf-8')
  }
  catch {
    // CSS file not found — render without styles
  }

  const html = renderDocument(doc, context, css, {
    previewMode: !isEditMode,
    editMode: isEditMode,
  })

  setResponseHeader(event, 'content-type', 'text/html; charset=utf-8')
  return html
})
