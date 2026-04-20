<script setup lang="ts">
interface TemplateFile {
  filename: string
  slug: string
  name: string
}

const { data: templates, status } = await useFetch<TemplateFile[]>('/api/templates')
</script>

<template>
  <div class="max-w-4xl mx-auto px-4 py-10">
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-gray-900">
        Document Templates
      </h1>
      <p class="mt-1 text-sm text-gray-500">
        Select a template to open in the editor.
      </p>
    </div>

    <div
      v-if="status === 'pending'"
      class="flex items-center justify-center py-20"
    >
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
    </div>

    <div
      v-else-if="!templates || templates.length === 0"
      class="text-center py-20 text-gray-400"
    >
      No templates found in json_templates/
    </div>

    <div
      v-else
      class="grid gap-3"
    >
      <NuxtLink
        v-for="tmpl in templates"
        :key="tmpl.filename"
        :to="`/editor/${tmpl.slug}`"
        class="group block bg-white rounded-lg border border-gray-200 p-5 shadow-sm hover:shadow-md hover:border-blue-300 transition-all"
      >
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-base font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
              {{ tmpl.name }}
            </h2>
            <p class="mt-1 text-xs text-gray-400 font-mono">
              {{ tmpl.filename }}
            </p>
          </div>
          <div class="flex items-center gap-3">
            <AtomsAppBadge variant="neutral">
              JSON
            </AtomsAppBadge>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-5 w-5 text-gray-300 group-hover:text-blue-500 transition-colors"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M9 5l7 7-7 7"
              />
            </svg>
          </div>
        </div>
      </NuxtLink>
    </div>
  </div>
</template>
