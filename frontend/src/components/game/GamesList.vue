<script setup lang="ts">
import { ref, onMounted } from "vue"
import { gamesServices } from "@/services/gamesServices"
import type { GameSummary } from "@/types/Game"

const games = ref<GameSummary[]>([])
const isLoading = ref(false)
const error = ref("")

const emit = defineEmits<{
  select: [id: string]
}>()

async function loadGames(){
    isLoading.value = true
    error.value = ""

    try {
        games.value = await gamesServices.getAll()
    } catch (err) {
        error.value = "Cannot load games"
        console.log(err)
    } finally {
        isLoading.value = false
    }
}
onMounted(loadGames)

</script>

<template>
    <section>
        <h2>Games</h2>
        <button @click="loadGames">Reload</button>
        <p v-if="isLoading">Please wait...</p>
        <p v-else-if="error">{{ error }}</p>
        <p v-else-if="games.length === 0">No games found</p>
        <ul v-else>
            <li v-for="game in games" :key="game.id">
                {{ game.name }}
            </li>
        </ul>
    </section>
</template>