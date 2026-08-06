/**
 * jsx-runtime — 自定义 JSX 运行时
 *
 * 将 JSX 编译产物转换为原生 HTMLElement / DocumentFragment。
 * 不依赖任何前端框架，仅使用原生 DOM API。
 *
 * 兼容 esbuild 的 automatic JSX 模式（jsxImportSource 指向本包）。
 */

/* ─────────────────────────────────────────────
 *  环境判定
 * ───────────────────────────────────────────── */
/// <reference path="./jsx-types.d.ts" />
declare const process: { env?: { NODE_ENV?: string } } | undefined

const isDev = typeof process !== 'undefined' && process?.env?.NODE_ENV !== 'production'

/* ─────────────────────────────────────────────
 *  工具函数
 * ───────────────────────────────────────────── */

function appendChild(parent: Node, child: unknown): void {
  if (child instanceof Node) {
    parent.appendChild(child)
  } else if (child != null && child !== false && child !== true) {
    parent.appendChild(document.createTextNode(String(child)))
  }
}

function appendChildren(parent: Node, children: unknown): void {
  if (children == null || children === false || children === true) return

  const arrayChildren = Array.isArray(children) ? children : [children]

  arrayChildren.forEach((child) => {
    appendChild(parent, child)
  })
}

function setProp(el: HTMLElement, name: string, value: unknown): void {
  // ref 回调
  if (name === 'ref' && typeof value === 'function') {
    ;(value as (node: HTMLElement) => void)(el)
    return
  }

  // 事件监听：onClick → click
  if (name.startsWith('on') && typeof value === 'function') {
    const eventName = name.slice(2).toLowerCase()
    el.addEventListener(eventName, value as EventListener)
    return
  }

  // style 对象
  if (name === 'style' && value && typeof value === 'object') {
    Object.assign(el.style, value as Partial<CSSStyleDeclaration>)
    return
  }

  // className 别名 → class
  if (name === 'className') {
    el.setAttribute('class', String(value))
    return
  }

  // htmlFor 别名 → for
  if (name === 'htmlFor') {
    el.setAttribute('for', String(value))
    return
  }

  // 布尔属性
  if (typeof value === 'boolean') {
    if (value) el.setAttribute(name, '')
    else el.removeAttribute(name)
    return
  }

  if (name === 'data' && typeof value === 'object') {
    Object.assign(el.dataset, value)
    return
  }

  // 普通属性
  if (value != null) {
    el.setAttribute(name, String(value))
  }
}

/** Fragment 组件 */
export function Fragment(props: { children?: any }): DocumentFragment {
  const frag = document.createDocumentFragment()
  appendChildren(frag, props?.children)
  return frag
}

/* ─────────────────────────────────────────────
 *  核心：createElement
 * ───────────────────────────────────────────── */
function createElement(type: any, props: Record<string, any> = {}, sourceInfo?: any): Node {
  // 1. Fragment
  if (type === Fragment) {
    const frag = document.createDocumentFragment()
    appendChildren(frag, props.children)
    return frag
  }

  // 2. 函数组件
  if (typeof type === 'function') {
    const result = type(props)

    if (result instanceof Node) return result

    // 返回的是 JSX 描述对象 → 递归
    if (result && typeof result === 'object' && 'type' in result) {
      return createElement(result.type, result.props, sourceInfo)
    }

    // string / number / null / undefined / boolean → TextNode
    return document.createTextNode(String(result ?? ''))
  }

  // 3. 原生 DOM 标签
  if (typeof type === 'string') {
    const el = document.createElement(type)

    Object.entries(props).forEach(([name, value]) => {
      if (name === 'children') {
        appendChildren(el, value)
      } else {
        setProp(el, name, value)
      }
    })

    // 开发模式：挂载 __source 方便调试
    if (isDev && sourceInfo) {
      Object.defineProperty(el, '__source', {
        value: sourceInfo,
        enumerable: false,
        writable: false,
      })
    }

    return el
  }

  throw new Error(`[jsx-runtime] Unknown JSX type: ${type}`)
}

/* ─────────────────────────────────────────────
 *  对外 API
 * ───────────────────────────────────────────── */

/** 生产模式入口（esbuild 自动注入） */
export function jsx(type: any, props?: Record<string, any>, key?: any, sourceInfo?: any): HTMLElement | DocumentFragment | Text {
  return createElement(type, props, sourceInfo) as HTMLElement | DocumentFragment | Text
}

/** 多子节点路径（esbuild 优化，行为与 jsx 一致） */
export const jsxs: typeof jsx = jsx

/** 开发模式入口（esbuild 自动注入，带源码位置信息） */
export function jsxDEV(
  type: any,
  props?: Record<string, any>,
  key?: any,
  isStatic?: boolean,
  source?: any,
  self?: any,
): HTMLElement | DocumentFragment | Text {
  return createElement(type, props, source) as HTMLElement | DocumentFragment | Text
}

/* ─────────────────────────────────────────────
 *  类型导出
 * ───────────────────────────────────────────── */

export type JSXNode = HTMLElement | DocumentFragment | Text | string | number | boolean | null | undefined

export type JSXChild = JSXNode | JSXChild[]

export interface JSXProps {
  children?: JSXChild
  [key: string]: any
}

export interface JSXElementDescriptor {
  type: any
  props: JSXProps
  key?: any
}

export type FC<P = {}> = (props: P & { children?: JSXChild }) => JSX.Element

export type ComponentProps<T extends (props: any) => any> = Parameters<T>[0]
