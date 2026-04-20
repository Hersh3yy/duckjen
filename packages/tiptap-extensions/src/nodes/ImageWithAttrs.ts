import Image from '@tiptap/extension-image'
import { VueNodeViewRenderer } from '@tiptap/vue-3'
import ImageView from '../node-views/ImageView.vue'

export const ImageWithAttrs = Image.extend({
  draggable: true,

  addAttributes() {
    return {
      ...this.parent?.(),
      caption: { default: '' },
      pdf_asset_id: { default: null },
      align: { default: 'left' },
      inline: { default: false },
      wrap_float: { default: 'left' },
      image_size_preset: { default: 'default' },
      width: { default: null, rendered: false },
      height: { default: null, rendered: false },
      lock_ratio: { default: true, rendered: false },
      aspect_ratio: { default: null, rendered: false },
      original_aspect_ratio: { default: null, rendered: false },
      crop_enabled: { default: false, rendered: false },
      crop_zoom: { default: 100, rendered: false },
      crop_x: { default: 50, rendered: false },
      crop_y: { default: 50, rendered: false },
      show_border: { default: false },
      border_radius: { default: true },
      border_color: { default: '#d1d5db' },
    }
  },

  addNodeView() {
    return VueNodeViewRenderer(ImageView)
  },
})
