export interface ProseMirrorMark {
  readonly type: string
  readonly attrs?: Record<string, unknown>
}

export interface ProseMirrorNode {
  readonly type: string
  readonly attrs?: Record<string, unknown>
  readonly content?: readonly ProseMirrorNode[]
  readonly text?: string
  readonly marks?: readonly ProseMirrorMark[]
}

export interface ProseMirrorDoc {
  readonly type: 'doc'
  readonly attrs?: Record<string, unknown>
  readonly content?: readonly ProseMirrorNode[]
}

export interface TemplatePage {
  readonly id: string
  readonly title?: string
  readonly pm: ProseMirrorDoc
  readonly blocks?: readonly unknown[]
  readonly settings?: PageSettings
}

export interface PageSettings {
  readonly size?: 'A4' | string
  readonly margin?: 'default' | string
}

export interface TemplateDocument {
  readonly schema_version?: number
  readonly pages: readonly TemplatePage[]
  readonly header?: string | null
  readonly footer?: string | null
}

export interface TokenAttrs {
  readonly expr: string
  readonly label?: string | null
  readonly value_type?: 'html' | 'text' | 'date' | 'money' | 'percent' | null
  readonly format?: string | null
  readonly bold?: boolean
  readonly italic?: boolean
  readonly underline?: boolean
  readonly strike?: boolean
  readonly superscript?: boolean
  readonly subscript?: boolean
  readonly render_as_list?: boolean
  readonly list_type?: 'bulletList' | 'orderedList' | null
  readonly list_style?: string | null
}

export interface RepeatAttrs {
  readonly collection_expr: string
  readonly item_alias?: string
  readonly preview_count?: number
  readonly render_mode?: 'repeat' | 'text_list' | null
  readonly join_style?: 'join_nl' | 'join_comma' | null
  readonly pluck_field?: string | null
}

export interface ConditionalBranchAttrs {
  readonly branchType: 'if' | 'elseif' | 'else'
  readonly expr?: string | null
  readonly expr_ui?: unknown
  readonly isActive?: boolean
}

export interface ConditionalAttrs {
  readonly activeBranchIndex?: number
  readonly branches_json?: ConditionalBranchData[] | string | null
}

export interface ConditionalBranchData {
  readonly type: 'if' | 'else_if' | 'else'
  readonly expr?: string | null
  readonly contentPm?: ProseMirrorDoc
}

export interface SignatureAttrs {
  readonly columns?: number
  readonly label?: string
  readonly show_date?: boolean
  readonly show_dotted_line?: boolean
  readonly auto_source?: string | null
  readonly name_exprs?: readonly string[]
  readonly subtitle_exprs?: readonly string[]
  readonly footer_exprs?: readonly string[]
  readonly signature_asset_exprs?: readonly string[]
  readonly private_text?: string
  readonly date_expr?: string | null
}

export interface TableAttrs {
  readonly table_preset?: string
}

export interface ImageAttrs {
  readonly src?: string
  readonly src_expr?: string
  readonly alt?: string
  readonly width?: number
  readonly height?: number
  readonly align?: string
  readonly preset?: string
  readonly inline?: boolean
  readonly wrap_float?: string
  readonly caption?: string
  readonly aspect_ratio?: number
  readonly aspect_ratio_expr?: string
  readonly crop_enabled?: boolean
  readonly crop_x?: number
  readonly crop_y?: number
  readonly crop_zoom?: number
  readonly border_radius?: boolean
  readonly show_border?: boolean
  readonly border_color?: string
  readonly original_aspect_ratio?: number
}

export type RenderContext = Record<string, unknown>
