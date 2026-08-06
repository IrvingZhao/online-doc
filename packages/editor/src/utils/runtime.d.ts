/**
 * runtime.d.ts — 对外 API 类型声明
 */

declare const process: { env?: { NODE_ENV?: string } } | undefined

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

/* ── 核心 API ─────────────────────────────── */
export function jsx(type: any, props?: JSXProps | null, key?: any, sourceInfo?: any): HTMLElement | DocumentFragment | Text

export const jsxs: typeof jsx

export function jsxDEV(
  type: any,
  props?: JSXProps | null,
  key?: any,
  isStatic?: boolean,
  source?: any,
  self?: any,
): HTMLElement | DocumentFragment | Text

export function Fragment(props: { children?: JSXChild }): DocumentFragment

/* ── 组件类型辅助 ─────────────────────────── */
export type FC<P = {}> = (props: P & { children?: JSXChild }) => JSXNode
export type ComponentProps<T extends (props: any) => any> = Parameters<T>[0]
