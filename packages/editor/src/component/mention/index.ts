import { Mention as TiptapMention, MentionOptions as TiptapMentionOptions } from '@tiptap/extension-mention'

export declare type MentionLinkParse = (param: string) => string

export interface MentionOptions extends TiptapMentionOptions {}

export const Mention = TiptapMention.extend<MentionOptions>({
  name: 'mention',
})
