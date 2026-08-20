//

// 追加上下文
// 开始位置
// editor

// 同时有多个
// dispatch tr 的时候，调用 updatePosition 根据 tr mapping 或者 根据相对地址 计算

import { Editor, EditorEvents } from '@tiptap/core'
import { MarkdownManager } from '@tiptap/markdown'
import { absolutePositionToRelativePosition, relativePositionToAbsolutePosition, ySyncPluginKey } from '@tiptap/y-tiptap'

export class StreamWriter implements UnderlyingSink<string> {
  // writeDate
  // markdown
  // 使用 latex 解析token，然后按照 段落 进行 处理

  constructor(
    range: { start: number; end: number },
    private readonly editor: Editor,
    markdownManager: MarkdownManager,
  ) {
    // editor 添加 transaction 事件
    this.editor.on('transaction', this.#editorTransactionHandle)
    this.#rangeStart = range.start
    this.#rangeEnd = range.end
    this.#markdownManager = markdownManager
    this.#ySync = ySyncPluginKey.getState(editor.state)
    if (this.#ySync) {
      const { type, binding } = this.#ySync
      this.#relativePositionStart = absolutePositionToRelativePosition(this.#rangeStart, type, binding.mapping)
      this.#relativePositionEnd = absolutePositionToRelativePosition(this.#rangeEnd, type, binding.mapping)
    }
    // TODO 计算 relative
  }

  readonly #editorTransactionHandle = this.#editorTransaction.bind(this)

  readonly #writerId: string = crypto.randomUUID()

  readonly #markdownManager: MarkdownManager

  #dispatching: boolean = false

  #hasMoreContent: boolean = false

  // 写入的内容的范围
  #rangeStart: number

  #rangeEnd: number

  // 协同 相对位置 配置
  #ySync: any

  #relativePositionStart: any

  #relativePositionEnd: any

  // 写入的内容
  #writeContent: string = ''

  // latex 解析

  #dispatch() {
    if (this.#dispatching) {
      this.#hasMoreContent = true
      return
    }
    if (!this.#hasMoreContent) {
      return
    }
    this.#dispatching = true
    setTimeout(() => {
      this.#insertContent()
    })
  }

  #editorTransaction({ transaction, editor }: EditorEvents['transaction']) {
    const syncMeta = transaction.getMeta(ySyncPluginKey)
    const streamMeta = transaction.getMeta(this.#writerId)
    if (syncMeta) {
      const { doc, type, binding } = this.#ySync
      // 云端同步过来的 将 pos 计算为 新的 range
      this.#rangeStart = relativePositionToAbsolutePosition(doc, type, this.#relativePositionStart, binding.mapping)!
      this.#rangeEnd = relativePositionToAbsolutePosition(doc, type, this.#relativePositionEnd, binding.mapping)!
    } else if (streamMeta) {
      // 本地 writer 修改
      const newRange = transaction.changedRange()
      this.#rangeEnd = newRange!.to
      if (streamMeta.replaceStart) {
        this.#rangeStart = this.#rangeEnd
      }
      if (this.#ySync) {
        const { type, binding } = this.#ySync
        this.#relativePositionStart = absolutePositionToRelativePosition(this.#rangeStart, type, binding.mapping)
        this.#relativePositionEnd = absolutePositionToRelativePosition(this.#rangeEnd, type, binding.mapping)
      }
      this.#dispatching = false
    } else if (transaction.docChanged) {
      // 本地修改 mapping 位置
      this.#rangeStart = transaction.mapping.map(this.#rangeStart)
      this.#rangeEnd = transaction.mapping.map(this.#rangeEnd)
    }
  }

  #writeMarkdownContent(markdown: string, replaceStart: boolean): void {
    try {
      const markdownData = this.editor.markdown?.parse(markdown)
      if (!markdownData?.content || markdownData.content.length === 0) {
        this.#dispatching = false
        return
      }
      const writeJsonData = this.editor.schema.nodeFromJSON(markdownData)

      const { tr } = this.editor.state

      tr.setMeta(this.#writerId, { replaceStart })
      tr.delete(this.#rangeStart, this.#rangeEnd)
      tr.insert(this.#rangeStart, writeJsonData.content)

      this.editor.view.dispatch(tr)
    } catch (e) {
      console.info('resolve error ===== ', e)
      // this.#dispatching = false
    }
  }

  #insertContent() {
    this.#hasMoreContent = false

    const contentRows = this.#writeContent.split('\n')
    const lastRow = contentRows.pop()!

    const writeContentList: string[] = [lastRow]

    if (contentRows.length > 0) {
      let latexContent = this.#markdownManager.instance.lexer(contentRows.join('\n'), this.#markdownManager.instance.defaults)
      const totalLength = latexContent.length
      while (totalLength - 1 < latexContent.length) {
        const tempRow = contentRows.pop()
        writeContentList.unshift(tempRow!)
        latexContent = this.#markdownManager.instance.lexer(contentRows.join('\n'), this.#markdownManager.instance.defaults)
      }
    }

    // 写入 剩余的 contentRow split
    if (contentRows.length > 0) {
      this.#writeMarkdownContent(contentRows.join('\n'), true)
    }
    this.#writeContent = writeContentList.join('\n')
    this.#writeMarkdownContent(writeContentList.join('\n'), false)
  }

  write(chunk: string) {
    this.#writeContent += chunk
    this.#hasMoreContent = true
    this.#dispatch()
  }

  close() {
    this.editor.off('transaction', this.#editorTransactionHandle)
  }
}
