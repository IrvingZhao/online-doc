import TextAlign from '@tiptap/extension-text-align'
import Color from '@tiptap/extension-text-style/color'
import FontFamily from '@tiptap/extension-text-style/font-family'
import FontSize from '@tiptap/extension-text-style/font-size'
import LineHeight from '@tiptap/extension-text-style/line-height'
import { TextStyle } from '@tiptap/extension-text-style/text-style'
import { type ExtensionsMap, generateKitExtension } from '../base'

export interface TextStyleKitOption extends ExtensionsMap {
  color: typeof Color
  fontFamily: typeof FontFamily
  fontSize: typeof FontSize
  textAlign: typeof TextAlign
  lineHeight: typeof LineHeight
  textStyle: typeof TextStyle
}

export const TextStyleKit = generateKitExtension<TextStyleKitOption>('TextStyleKit', {
  color: Color,
  fontFamily: FontFamily,
  fontSize: FontSize,
  textAlign: TextAlign,
  lineHeight: LineHeight,
  textStyle: TextStyle,
})
