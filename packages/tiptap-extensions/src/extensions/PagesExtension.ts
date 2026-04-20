import { Extension } from '@tiptap/core'
import { Plugin, PluginKey, TextSelection } from '@tiptap/pm/state'
import type { EditorView } from '@tiptap/pm/view'

const pagesPluginKey = new PluginKey('pages')

interface PagesPluginState {
  lastMeasuredHeight: number
  lastOverflowPos: number | null
  isChecking: boolean
}

export interface PagesExtensionOptions {
  pageFormat: string
  marginTop: number
  marginBottom: number
  marginLeft: number
  marginRight: number
  headerHeight: number
  footerHeight: number
  header: string
  footer: string
  pageId: string | null
  onOverflow: ((pageId: string, splitPos: number) => void) | null
  onPullBack: ((pageId: string) => void) | null
  onBackspaceAtStart: ((pageId: string) => void) | null
}

function measureContentHeight(editorEl: HTMLElement, scale = 1): number {
  try {
    const rootRect = editorEl.getBoundingClientRect()
    const children = Array.from(editorEl.children || [])
    if (!children.length) return 0
    let maxBottom = 0
    for (const el of children) {
      if (!el || typeof el.getBoundingClientRect !== 'function') continue
      const r = el.getBoundingClientRect()
      const bottom = (r.bottom - rootRect.top) / (scale || 1)
      if (bottom > maxBottom) maxBottom = bottom
    }
    return maxBottom
  } catch {
    return 0
  }
}

function findSplitPosition(view: EditorView, maxHeight: number, scale = 1): number | null {
  const { state } = view
  const { doc } = state
  const editorEl = view.dom
  if (!editorEl) return null

  const pageEl = editorEl.closest('.PdfTemplateEditorCanvas__page')
  if (!pageEl) return null

  const pageRect = pageEl.getBoundingClientRect()
  const editorRect = editorEl.getBoundingClientRect()

  const topOffset = (editorRect.top - pageRect.top) / scale
  const maxY = topOffset + maxHeight

  let currentY = topOffset
  let splitIndex: number | null = null

  for (let i = 0; i < doc.childCount; i++) {
    if (splitIndex !== null) break

    const node = doc.child(i)
    if (!node) continue

    let pos = 1
    for (let j = 0; j < i; j++) {
      const prevNode = doc.child(j)
      if (prevNode) pos += prevNode.nodeSize
    }

    const dom = view.nodeDOM(pos)
    if (!dom) continue

    const element = (dom as Node).nodeType === Node.TEXT_NODE ? (dom as Node).parentElement : dom as HTMLElement
    if (!element || typeof (element as HTMLElement).getBoundingClientRect !== 'function') continue

    const nodeRect = (element as HTMLElement).getBoundingClientRect()
    const nodeTop = (nodeRect.top - pageRect.top) / scale
    const nodeBottom = (nodeRect.bottom - pageRect.top) / scale
    const nodeHeight = nodeBottom - nodeTop

    if (nodeTop < maxY && nodeBottom > maxY) {
      splitIndex = i
      break
    }

    if (currentY + nodeHeight > maxY) {
      splitIndex = i
      break
    }

    currentY = nodeBottom
  }

  if (splitIndex === null) return null

  let pos = 1
  for (let i = 0; i < splitIndex; i++) {
    const node = doc.child(i)
    if (node) pos += node.nodeSize
  }

  return pos
}

export const PagesExtension = Extension.create<PagesExtensionOptions>({
  name: 'pages',

  addOptions() {
    return {
      pageFormat: 'A4',
      marginTop: 20,
      marginBottom: 20,
      marginLeft: 20,
      marginRight: 20,
      headerHeight: 0,
      footerHeight: 29,
      header: '',
      footer: '',
      pageId: null,
      onOverflow: null,
      onPullBack: null,
      onBackspaceAtStart: null,
    }
  },

  addGlobalAttributes() {
    return [
      {
        types: ['doc'],
        attributes: {
          pageFormat: {
            default: 'A4',
            parseHTML: (element: HTMLElement) => element.getAttribute('data-page-format') || 'A4',
            renderHTML: (attributes: Record<string, unknown>) => {
              if (!attributes.pageFormat) return {}
              return { 'data-page-format': attributes.pageFormat }
            },
          },
        },
      },
    ]
  },

  addProseMirrorPlugins() {
    const { pageFormat, marginTop, marginBottom, footerHeight, pageId, onOverflow, onPullBack, onBackspaceAtStart } = this.options

    const getPageHeight = (): number => {
      const totalHeight = 297
      const effectiveFooter = Math.max(footerHeight || 0, marginBottom)
      const contentHeight = totalHeight - marginTop - effectiveFooter
      return contentHeight * 3.7795
    }

    const pageHeight = getPageHeight()

    return [
      new Plugin({
        key: pagesPluginKey,
        state: {
          init(): PagesPluginState {
            return { lastMeasuredHeight: 0, lastOverflowPos: null, isChecking: false }
          },
          apply(tr, value): PagesPluginState {
            const meta = tr.getMeta(pagesPluginKey) as Partial<PagesPluginState> | undefined
            if (meta) return { ...value, ...meta }
            if (tr.docChanged) return { ...value, lastOverflowPos: null }
            return value
          },
        },
        props: {
          handleKeyDown(view: EditorView, event: KeyboardEvent): boolean {
            if (event.key === 'Backspace') {
              const { state: editorState } = view
              const { selection } = editorState
              if (!selection.empty || !(selection instanceof TextSelection)) return false

              const $from = selection.$from
              const isAtDocStart = $from.depth === 1 && $from.index(0) === 0 && $from.parentOffset === 0

              if (isAtDocStart && pageId && onBackspaceAtStart) {
                event.preventDefault()
                onBackspaceAtStart(pageId)
                return true
              }
            }

            if (event.key === 'Enter' && !event.shiftKey) {
              const editorEl = view.dom
              if (!editorEl) return false

              const pageEl = editorEl.closest('.PdfTemplateEditorCanvas__page')
              if (!pageEl) return false

              const pageWrap = pageEl.closest('.PdfTemplateEditorCanvas__pageWrap')
              const scaleMatch = (pageWrap as HTMLElement)?.style.transform.match(/scale\((.+)\)/)
              const scale = scaleMatch ? parseFloat(scaleMatch[1]!) : 1

              const currentHeight = measureContentHeight(editorEl as HTMLElement, scale)
              const estimatedNewHeight = currentHeight + 24
              const threshold = pageHeight - 5

              if (estimatedNewHeight > threshold && pageId && onOverflow) {
                let splitPos = findSplitPosition(view, pageHeight, scale)
                if (splitPos === null) {
                  splitPos = view.state.selection.$from.pos
                }
                if (splitPos !== null) {
                  event.preventDefault()
                  onOverflow(pageId, splitPos)
                  return true
                }
              }
            }

            return false
          },
        },
        view(editorView: EditorView) {
          const styleId = 'tiptap-pages-extension-styles'
          if (!document.getElementById(styleId)) {
            const style = document.createElement('style')
            style.id = styleId
            style.textContent = `
              .ProseMirror[data-page-format] { position: relative; }
              .ProseMirror[data-page-format="A4"] {
                width: 100%;
                min-height: calc(297mm - ${marginTop}mm - ${Math.max(footerHeight || 0, marginBottom)}mm);
                max-height: calc(297mm - ${marginTop}mm - ${Math.max(footerHeight || 0, marginBottom)}mm);
                box-sizing: border-box;
                overflow: hidden;
              }
              .ProseMirror .page-break { page-break-after: always; break-after: page; margin: 0; padding: 0; height: 0; border: none; }
              .ProseMirror[data-page-format] > *:first-child { margin-top: 0; }
            `
            document.head.appendChild(style)
          }

          const updatePageFormat = (): void => {
            const dom = editorView.dom
            if (dom) dom.setAttribute('data-page-format', pageFormat)
          }

          updatePageFormat()

          let rafId: number | null = null
          let lastCheckTime = 0
          const CHECK_THROTTLE = 50

          const checkOverflow = (): void => {
            const now = Date.now()
            if (now - lastCheckTime < CHECK_THROTTLE) {
              if (rafId) window.cancelAnimationFrame(rafId)
              rafId = window.requestAnimationFrame(checkOverflow)
              return
            }
            lastCheckTime = now

            if (editorView.isDestroyed) return

            const pluginState = pagesPluginKey.getState(editorView.state) as PagesPluginState | undefined
            if (pluginState?.isChecking) return

            const editorEl = editorView.dom
            if (!editorEl || !pageId) return

            const pageEl = editorEl.closest('.PdfTemplateEditorCanvas__page')
            if (!pageEl) return

            const pageWrap = pageEl.closest('.PdfTemplateEditorCanvas__pageWrap')
            const scaleMatch = (pageWrap as HTMLElement)?.style.transform.match(/scale\((.+)\)/)
            const scale = scaleMatch ? parseFloat(scaleMatch[1]!) : 1

            const contentHeight = measureContentHeight(editorEl as HTMLElement, scale)
            const threshold = pageHeight - 5

            if (contentHeight > threshold) {
              const splitPos = findSplitPosition(editorView, pageHeight, scale)
              if (splitPos !== null && splitPos > 1) {
                const currentOverflowPos = pluginState?.lastOverflowPos
                if (currentOverflowPos !== splitPos || (currentOverflowPos === null && contentHeight > threshold + 10)) {
                  if (onOverflow) onOverflow(pageId, splitPos)

                  if (!editorView.isDestroyed) {
                    const tr = editorView.state.tr.setMeta(pagesPluginKey, { lastOverflowPos: splitPos, lastMeasuredHeight: contentHeight, isChecking: true })
                    tr.setMeta('addToHistory', false)
                    editorView.dispatch(tr)

                    setTimeout(() => {
                      if (!editorView.isDestroyed) {
                        const tr2 = editorView.state.tr.setMeta(pagesPluginKey, { isChecking: false })
                        tr2.setMeta('addToHistory', false)
                        editorView.dispatch(tr2)
                      }
                    }, 300)
                  }
                }
              }
            } else if (pluginState?.lastOverflowPos !== null && pluginState?.lastOverflowPos !== undefined) {
              if (onPullBack) onPullBack(pageId)

              if (!editorView.isDestroyed) {
                const tr = editorView.state.tr.setMeta(pagesPluginKey, { lastOverflowPos: null, lastMeasuredHeight: contentHeight })
                tr.setMeta('addToHistory', false)
                editorView.dispatch(tr)
              }
            }
          }

          const scheduleCheck = (): void => {
            if (rafId) window.cancelAnimationFrame(rafId)
            rafId = window.requestAnimationFrame(checkOverflow)
          }

          ;[500, 1200, 2500].forEach((delay) => {
            setTimeout(() => {
              if (!editorView.isDestroyed) scheduleCheck()
            }, delay)
          })

          return {
            update(view: EditorView, prevState) {
              updatePageFormat()
              if (prevState.doc !== view.state.doc) scheduleCheck()
            },
            destroy() {
              if (rafId) window.cancelAnimationFrame(rafId)
            },
          }
        },
      }),
    ]
  },

  addCommands() {
    return {
      setPageFormat: (format: string) => ({ commands }: { commands: Record<string, any> }) => {
        return commands.updateAttributes('doc', { pageFormat: format })
      },
      insertPageBreak: () => ({ chain }: { chain: any }) => {
        return chain().insertContent({ type: 'pageBreak', attrs: {} }).run()
      },
    }
  },
})
