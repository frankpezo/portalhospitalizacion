<script setup>
import { ref } from 'vue'
import SidebarComponentAmin from './sidebarComponentAdmin.vue'
import NavbarComponentAdmin from './NavbarComponentAdmin.vue'

const sidebarOpen = ref(false)
const sidebarCollapsed = ref(false)

function handleToggleCollapsed() {
  if (typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches) {
    sidebarCollapsed.value = !sidebarCollapsed.value
  } else {
    sidebarOpen.value = !sidebarOpen.value
  }
}
</script>

<template>
  <div class="flex h-screen bg-gray-100">
    <div
      v-if="sidebarOpen"
      @click="sidebarOpen = false"
      class="fixed inset-0 bg-black/40 z-30 md:hidden"
    ></div>

    <SidebarComponentAmin
      :open="sidebarOpen"
      :collapsed="sidebarCollapsed"
      @toggle-collapsed="handleToggleCollapsed"
    ></SidebarComponentAmin>

    <div class="flex-1 flex flex-col">
      <NavbarComponentAdmin @toggle="sidebarOpen = !sidebarOpen"></NavbarComponentAdmin>
      <main class="flex-1 overflow-y-auto p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>
