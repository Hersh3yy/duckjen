import { readdir } from 'node:fs/promises'
import { resolve } from 'node:path'

export default defineEventHandler(async () => {
  const templatesDir = resolve(process.cwd(), '..', 'json_templates')

  try {
    const files = await readdir(templatesDir)
    const jsonFiles = files.filter(f => f.endsWith('.json'))

    return jsonFiles.map(file => ({
      filename: file,
      slug: encodeURIComponent(file.replace('.json', '')),
      name: file
        .replace('.json', '')
        .replace(/_/g, ' ')
        .replace(/\b\w/g, c => c.toUpperCase()),
    }))
  }
  catch {
    return []
  }
})
