/**
 * jsx-types.d.ts
 *
 * 全局 JSX 命名空间声明，解决：
 *   - TS7026: JSX element implicitly has type 'any'
 *   - TS7052: Element implicitly has type 'any'
 *
 * 使用方式：在 tsconfig.json 中确保本文件被 include。
 */

/* ─────────────────────────────────────────────
 *  全局 JSX 命名空间
 * ───────────────────────────────────────────── */
declare global {
  namespace JSX {
    /* ── 基础属性（所有标签共享） ────────────── */
    interface BaseAttributes {
      key?: string | number
      ref?: (node: any) => void
      children?: any

      /* 标准 HTML 属性 */
      id?: string
      class?: string
      className?: string
      style?: Partial<CSSStyleDeclaration> | string
      title?: string
      lang?: string
      dir?: 'ltr' | 'rtl' | 'auto'
      hidden?: boolean
      tabIndex?: number
      accessKey?: string
      contentEditable?: 'true' | 'false' | 'inherit'
      spellCheck?: boolean
      draggable?: boolean
      translate?: 'yes' | 'no'

      /* 废弃但仍常见的属性（消除 TS7052） */
      align?: string
      valign?: 'top' | 'middle' | 'bottom' | 'baseline'
      bgcolor?: string
      border?: string
      width?: string | number
      height?: string | number

      /* ARIA */
      role?: string
      'aria-label'?: string
      'aria-hidden'?: 'true' | 'false'
      'aria-describedby'?: string
      'aria-labelledby'?: string
      'aria-expanded'?: 'true' | 'false'
      'aria-controls'?: string
      'aria-live'?: 'off' | 'polite' | 'assertive'
      'aria-atomic'?: 'true' | 'false'
      'aria-busy'?: 'true' | 'false'
      'aria-checked'?: 'true' | 'false' | 'mixed'
      'aria-disabled'?: 'true' | 'false'
      'aria-selected'?: 'true' | 'false'
      'aria-modal'?: 'true' | 'false'
      'aria-readonly'?: 'true' | 'false'
      'aria-required'?: 'true' | 'false'

      /* data-* / aria-* 任意属性 */
      data?: Record<string, any>
      [attr: `data-${string}`]: any
      [attr: `aria-${string}`]: any
    }

    /* ── 事件处理器类型 ──────────────────────── */
    interface EventHandlers {
      onClick?: (e: MouseEvent) => void
      onDblClick?: (e: MouseEvent) => void
      onContextMenu?: (e: MouseEvent) => void
      onMouseDown?: (e: MouseEvent) => void
      onMouseUp?: (e: MouseEvent) => void
      onMouseEnter?: (e: MouseEvent) => void
      onMouseLeave?: (e: MouseEvent) => void
      onMouseMove?: (e: MouseEvent) => void
      onMouseOver?: (e: MouseEvent) => void
      onMouseOut?: (e: MouseEvent) => void

      onKeyDown?: (e: KeyboardEvent) => void
      onKeyUp?: (e: KeyboardEvent) => void
      onKeyPress?: (e: KeyboardEvent) => void

      onInput?: (e: InputEvent) => void
      onChange?: (e: Event) => void
      onSubmit?: (e: SubmitEvent) => void
      onFocus?: (e: FocusEvent) => void
      onBlur?: (e: FocusEvent) => void
      onSelect?: (e: Event) => void

      onScroll?: (e: Event) => void
      onWheel?: (e: WheelEvent) => void

      onTouchStart?: (e: TouchEvent) => void
      onTouchMove?: (e: TouchEvent) => void
      onTouchEnd?: (e: TouchEvent) => void

      onDragStart?: (e: DragEvent) => void
      onDrag?: (e: DragEvent) => void
      onDragEnd?: (e: DragEvent) => void
      onDragOver?: (e: DragEvent) => void
      onDragEnter?: (e: DragEvent) => void
      onDragLeave?: (e: DragEvent) => void
      onDrop?: (e: DragEvent) => void

      onLoad?: (e: Event) => void
      onError?: (e: Event) => void
      onAbort?: (e: Event) => void

      onAnimationStart?: (e: AnimationEvent) => void
      onAnimationEnd?: (e: AnimationEvent) => void
      onAnimationIteration?: (e: AnimationEvent) => void

      onTransitionStart?: (e: TransitionEvent) => void
      onTransitionEnd?: (e: TransitionEvent) => void

      onCopy?: (e: ClipboardEvent) => void
      onCut?: (e: ClipboardEvent) => void
      onPaste?: (e: ClipboardEvent) => void

      onReset?: (e: Event) => void
      onInvalid?: (e: Event) => void
    }

    /* ── 每个标签的 props = Base + Events + 自定义 ── */
    type ElementProps<T = {}> = BaseAttributes & EventHandlers & T

    /* ── JSX 元素类型 ────────────────────────── */
    type Element = HTMLElement | DocumentFragment | Text

    /* ── children 属性名约定 ─────────────────── */
    interface ElementChildrenAttribute {
      children: {}
    }

    /* ── IntrinsicElements（所有 HTML 标签） ──── */
    interface IntrinsicElements {
      /* 文档结构 */
      html: ElementProps<{ lang?: string; manifest?: string }>
      head: ElementProps
      body: ElementProps
      title: ElementProps
      meta: ElementProps<{
        charset?: string
        content?: string
        'http-equiv'?: string
        name?: string
        property?: string
      }>
      base: ElementProps<{ href?: string; target?: string }>
      link: ElementProps<{
        rel?: string
        href?: string
        type?: string
        sizes?: string
        as?: string
        media?: string
        crossorigin?: string
        integrity?: string
      }>
      style: ElementProps<{ type?: string; media?: string; scoped?: boolean }>

      /* 文本内容 */
      div: ElementProps
      span: ElementProps
      p: ElementProps
      h1: ElementProps
      h2: ElementProps
      h3: ElementProps
      h4: ElementProps
      h5: ElementProps
      h6: ElementProps
      blockquote: ElementProps<{ cite?: string }>
      pre: ElementProps
      code: ElementProps
      em: ElementProps
      strong: ElementProps
      small: ElementProps
      mark: ElementProps
      del: ElementProps
      ins: ElementProps
      sub: ElementProps
      sup: ElementProps
      br: ElementProps
      hr: ElementProps
      a: ElementProps<{
        href?: string
        target?: '_blank' | '_self' | '_parent' | '_top'
        rel?: string
        download?: boolean | string
        hreflang?: string
        type?: string
        referrerpolicy?: string
      }>

      /* 列表 */
      ul: ElementProps
      ol: ElementProps<{ start?: number; reversed?: boolean; type?: '1' | 'a' | 'A' | 'i' | 'I' }>
      li: ElementProps<{ value?: number }>
      dl: ElementProps
      dt: ElementProps
      dd: ElementProps

      /* 表格 */
      table: ElementProps<{ border?: number; cellpadding?: number; cellspacing?: number }>
      thead: ElementProps
      tbody: ElementProps
      tfoot: ElementProps
      tr: ElementProps
      th: ElementProps<{
        colspan?: number
        rowspan?: number
        headers?: string
        scope?: 'row' | 'col' | 'rowgroup' | 'colgroup'
        abbr?: string
      }>
      td: ElementProps<{ colspan?: number; rowspan?: number; headers?: string }>
      caption: ElementProps

      /* 表单 */
      form: ElementProps<{
        action?: string
        method?: 'get' | 'post'
        enctype?: string
        target?: string
        autocomplete?: 'on' | 'off'
        novalidate?: boolean
        acceptCharset?: string
      }>
      input: ElementProps<{
        type?: string
        name?: string
        value?: string | number
        placeholder?: string
        disabled?: boolean
        readonly?: boolean
        required?: boolean
        checked?: boolean
        autocomplete?: string
        autofocus?: boolean
        min?: number | string
        max?: number | string
        step?: number | string
        minLength?: number
        maxLength?: number
        pattern?: string
        size?: number
        multiple?: boolean
        accept?: string
        src?: string
        alt?: string
      }>
      textarea: ElementProps<{
        name?: string
        placeholder?: string
        disabled?: boolean
        readonly?: boolean
        required?: boolean
        rows?: number
        cols?: number
        maxLength?: number
        minLength?: number
        wrap?: 'soft' | 'hard'
        autocomplete?: string
        autofocus?: boolean
      }>
      select: ElementProps<{
        name?: string
        disabled?: boolean
        required?: boolean
        multiple?: boolean
        size?: number
        autocomplete?: string
        autofocus?: boolean
      }>
      option: ElementProps<{
        value?: string
        disabled?: boolean
        selected?: boolean
        label?: string
      }>
      optgroup: ElementProps<{ label?: string; disabled?: boolean }>
      button: ElementProps<{
        type?: 'button' | 'submit' | 'reset'
        name?: string
        value?: string
        disabled?: boolean
        form?: string
        formaction?: string
        formenctype?: string
        formmethod?: string
        formtarget?: string
        formnovalidate?: boolean
        autofocus?: boolean
      }>
      label: ElementProps<{ for?: string; form?: string }>
      fieldset: ElementProps<{ disabled?: boolean; form?: string; name?: string }>
      legend: ElementProps
      datalist: ElementProps
      output: ElementProps<{ for?: string; form?: string; name?: string }>
      progress: ElementProps<{ value?: number; max?: number }>
      meter: ElementProps<{
        value?: number
        min?: number
        max?: number
        low?: number
        high?: number
        optimum?: number
      }>

      /* 媒体 */
      img: ElementProps<{
        src?: string
        alt?: string
        width?: number | string
        height?: number | string
        loading?: 'lazy' | 'eager'
        decoding?: 'sync' | 'async' | 'auto'
        srcset?: string
        sizes?: string
        crossorigin?: string
        referrerpolicy?: string
        usemap?: string
      }>
      picture: ElementProps
      source: ElementProps<{ src?: string; srcset?: string; sizes?: string; type?: string; media?: string }>
      video: ElementProps<{
        src?: string
        poster?: string
        controls?: boolean
        autoplay?: boolean
        loop?: boolean
        muted?: boolean
        preload?: 'none' | 'metadata' | 'auto'
        width?: number | string
        height?: number | string
        playsinline?: boolean
        crossorigin?: string
      }>
      audio: ElementProps<{
        src?: string
        controls?: boolean
        autoplay?: boolean
        loop?: boolean
        muted?: boolean
        preload?: 'none' | 'metadata' | 'auto'
        crossorigin?: string
      }>
      canvas: ElementProps<{ width?: number; height?: number }>
      iframe: ElementProps<{
        src?: string
        srcdoc?: string
        width?: number | string
        height?: number | string
        frameborder?: number | string
        allow?: string
        allowfullscreen?: boolean
        loading?: 'lazy' | 'eager'
        referrerpolicy?: string
        sandbox?: string
      }>
      embed: ElementProps<{ src?: string; type?: string; width?: number | string; height?: number | string }>
      object: ElementProps<{
        data?: string
        type?: string
        width?: number | string
        height?: number | string
        usemap?: string
        form?: string
        name?: string
      }>
      param: ElementProps<{ name?: string; value?: string }>

      /* 交互 / 语义 */
      header: ElementProps
      footer: ElementProps
      main: ElementProps
      nav: ElementProps
      section: ElementProps
      article: ElementProps
      aside: ElementProps
      figure: ElementProps
      figcaption: ElementProps
      details: ElementProps<{ open?: boolean }>
      summary: ElementProps
      dialog: ElementProps<{ open?: boolean; returnValue?: string }>
      menu: ElementProps
      menuitem: ElementProps
      template: ElementProps

      /* SVG（基础支持） */
      svg: ElementProps<{
        width?: number | string
        height?: number | string
        viewBox?: string
        xmlns?: string
        fill?: string
        stroke?: string
        'stroke-width'?: number | string
        transform?: string
      }>
      path: ElementProps<{ d?: string; fill?: string; stroke?: string }>
      circle: ElementProps<{ cx?: number; cy?: number; r?: number; fill?: string; stroke?: string }>
      rect: ElementProps<{ x?: number; y?: number; width?: number; height?: number; rx?: number; ry?: number; fill?: string }>
      line: ElementProps<{ x1?: number; y1?: number; x2?: number; y2?: number; stroke?: string }>
      polygon: ElementProps<{ points?: string; fill?: string; stroke?: string }>
      polyline: ElementProps<{ points?: string; fill?: string; stroke?: string }>
      ellipse: ElementProps<{ cx?: number; cy?: number; rx?: number; ry?: number; fill?: string }>
      text: ElementProps<{ x?: number; y?: number; fill?: string; 'font-size'?: number | string }>
      g: ElementProps<{ transform?: string; fill?: string }>
      defs: ElementProps
      linearGradient: ElementProps<{ id?: string; x1?: string; y1?: string; x2?: string; y2?: string }>
      stop: ElementProps<{ offset?: string; 'stop-color'?: string }>

      /* 通配：任何未列出的标签 */
      [elemName: string]: ElementProps
    }
  }
}

export {}
