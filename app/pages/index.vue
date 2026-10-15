<template>
  <OrganismsTemplatesLibrary
    :templates="templates ?? null"
    :pending="status === 'pending'"
  />
</template>

<script setup lang="ts">
import type { TemplateFile } from '../../shared/types/template-file'

const { data: templates, status } = await useFetch<TemplateFile[]>('/api/templates')
</script>
