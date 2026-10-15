<template>
  <div class="max-w-4xl mx-auto px-4 py-10">
    <MoleculesTemplatesSectionHeader
      title="Document Templates"
      description="Select a template to open in the editor."
    />

    <AtomsSpinner v-if="pending" />

    <MoleculesTemplatesEmptyState
      v-else-if="!templates || templates.length === 0"
      message="No templates found in json_templates/"
    />

    <div
      v-else
      class="grid gap-3"
    >
      <MoleculesTemplateListCard
        v-for="tmpl in templates"
        :key="tmpl.filename"
        :name="tmpl.name"
        :filename="tmpl.filename"
        :to="`/editor/${tmpl.slug}`"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { TemplateFile } from '../../../shared/types/template-file'

interface Props {
  templates: TemplateFile[] | null
  pending: boolean
}

defineProps<Props>()
</script>
