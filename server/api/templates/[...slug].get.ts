import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Missing template slug' })
  }

  const filename = `${decodeURIComponent(slug)}.json`
  const templatesDir = resolve(process.cwd(), '..', 'json_templates')
  const filePath = resolve(templatesDir, filename)

  if (!filePath.startsWith(templatesDir)) {
    throw createError({ statusCode: 403, statusMessage: 'Path traversal denied' })
  }

  try {
    const raw = await readFile(filePath, 'utf-8')
    return JSON.parse(raw)
  }
  catch {
    throw createError({ statusCode: 404, statusMessage: `Template not found: ${filename}` })
  }
})
