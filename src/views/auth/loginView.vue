<script setup>
import { ref } from 'vue'
import portadaImg from '../../assets/img/portada.jpg'
import logoImg from '../../assets/img/logowisar.png'
import { useRouter } from 'vue-router'
import { loginStore } from '@/stores/login.store'

const router = useRouter()
const apiLoginStore = loginStore()
const form = ref({
  login: '',
  passwd: '',
})

const showPassword = ref(false)

const submit = async () => {
  const ok = await apiLoginStore.login(form.value)
  if (ok) {
    router.push('/admin')
  }
}
</script>

<template>
  <main class="min-h-screen w-full bg-slate-100 lg:grid lg:grid-cols-2">
    <section class="hidden lg:block" aria-label="Portada institucional">
      <img :src="portadaImg" alt="Portada" class="h-full w-full object-cover" />
    </section>

    <section
      class="flex min-h-screen items-center justify-center bg-linear-to-br from-slate-100 via-slate-100 to-slate-200 px-4 py-8 sm:px-6"
    >
      <div class="w-full max-w-md rounded-3xl bg-white p-7 shadow-md shadow-slate-300/15 sm:p-10">
        <div class="mb-12 flex justify-center">
          <img :src="logoImg" alt="Logo" class="w-48 max-w-full object-contain" />
        </div>

        <br />
        <form class="flex flex-col gap-6" @submit.prevent="submit">
          <div>
            <label for="usuario" class="text-sm font-bold tracking-wide text-slate-800"
              >Usuario</label
            >
            <input
              id="usuario"
              v-model.trim="form.login"
              type="text"
              placeholder="Tu usuario"
              autocomplete="username"
              class="mt-2.5 h-13 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#78C7CB]/60 focus:bg-white focus:ring-2 focus:ring-[#78C7CB]/15"
            />
          </div>

          <div>
            <label for="clave" class="text-sm font-bold tracking-wide text-slate-800">
              Contraseña
            </label>
            <div class="relative mt-2.5">
              <input
                id="clave"
                v-model.trim="form.passwd"
                :type="showPassword ? 'text' : 'password'"
                placeholder="••••••••"
                autocomplete="current-password"
                class="h-13 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 pr-14 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#78C7CB]/60 focus:bg-white focus:ring-2 focus:ring-[#78C7CB]/15"
              />
              <button
                type="button"
                class="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-500 transition hover:text-slate-700"
                :aria-label="showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
                @click="showPassword = !showPassword"
              >
                <svg
                  v-if="showPassword"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  class="h-5 w-5"
                  aria-hidden="true"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M3 3l18 18M10.58 10.58A2 2 0 0012 14a2 2 0 001.42-.58M9.88 5.09A10.94 10.94 0 0112 5c5 0 9.27 3.11 11 7-1.03 2.31-2.75 4.22-4.9 5.43M6.6 6.6C4.22 7.86 2.35 9.73 1 12c.68 1.47 1.65 2.8 2.84 3.92"
                  />
                </svg>

                <svg
                  v-else
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  class="h-5 w-5"
                  aria-hidden="true"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M2.46 12C3.73 7.94 7.52 5 12 5s8.27 2.94 9.54 7c-1.27 4.06-5.06 7-9.54 7s-8.27-2.94-9.54-7z"
                  />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </div>
          </div>

          <button
            type="submit"
            class="mt-3 h-13 w-full rounded-2xl bg-[#78C7CB] text-base font-semibold text-white shadow-lg shadow-[#78C7CB]/40 transition duration-200 hover:-translate-y-0.5 hover:brightness-95 active:translate-y-0"
          >
            Inicar sesión
          </button>
        </form>
      </div>
    </section>
  </main>
</template>
