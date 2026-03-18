<script setup>
defineProps({ open: Boolean, collapsed: Boolean })
const emit = defineEmits(['close', 'toggleCollapsed'])
</script>

<template>
  <aside
    class="fixed md:static inset-y-0 left-0 z-40 bg-[#78C7CB] border-r border-white/30 transform transition-all duration-300 ease-in-out"
    :class="[
      open ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
      collapsed ? 'md:w-20 lg:w-20 w-64' : 'w-64 md:w-64 lg:w-72',
    ]"
  >
    <!-- BRAND / HEADER -->
    <div
      :class="[
        'h-16 flex items-center mb-8 relative',
        collapsed ? 'justify-center px-2' : 'pl-6 pr-2',
      ]"
    >
      <!-- TEXTO SOLO CUANDO ESTA ABIERTO -->
      <!-- LOGO SOLO CUANDO ESTA ABIERTO -->
      <img
        v-if="!collapsed"
        src="@/assets/logo/logoblanco.png"
        alt="WISAR Salud"
        class="h-16 object-contain"
      />

      <!-- BOTON -->
      <button
        @click="emit('toggleCollapsed')"
        :class="[
          'p-2 rounded-lg transition',
          collapsed
            ? 'mx-auto hover:bg-white/20'
            : 'absolute right-1 top-1/2 -translate-y-1/2 hover:bg-white/20',
        ]"
      >
        <!--  HAMBURGUESA (cuando está colapsado) -->
        <svg v-if="collapsed" class="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none">
          <path
            d="M4 6h16M4 12h16M4 18h16"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          />
        </svg>

        <!--X (cuando está abierto) -->
        <svg v-else class="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none">
          <path
            d="M6 18L18 6M6 6l12 12"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          />
        </svg>
      </button>
    </div>

    <!-- NAV -->
    <nav class="p-3 space-y-2 text-sm">
      <!-- DASHBOARD -->
      <RouterLink
        to="/admin/inicio"
        @click="emit('close')"
        class="group flex items-center gap-3 px-4 py-2.5 rounded-xl text-white hover:bg-white/20 hover:text-white transition-all duration-200"
        active-class="bg-white/25 text-white font-semibold"
      >
        <svg class="w-5 h-5 transition-colors duration-200" viewBox="0 0 24 24" fill="none">
          <path
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M3 12l2-2 7-7 7 7M5 10v10h14V10"
          />
        </svg>
        <span :class="[collapsed ? 'hidden' : 'inline-block']">Dashboard</span>
      </RouterLink>
    </nav>
  </aside>
</template>
