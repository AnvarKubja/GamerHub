<script setup lang="ts">
import {useAuth} from "@/composables/useAuth"
const {user, logout} = useAuth()
</script>

<template>
  <div>
    <header>
      <nav class="?">
        <a>GamerHub</a>
        <div>
          <RouterLink class="?" to="/users">Users</RouterLink>
          <RouterLink class="?" to="/register">Sign up</RouterLink>
          <RouterLink class="?" to="/login">Log in</RouterLink>
          
        </div>

      </nav>
    </header>

    <main>
      <RouterView/>
    </main>

  </div>
</template>

<style scoped></style>
