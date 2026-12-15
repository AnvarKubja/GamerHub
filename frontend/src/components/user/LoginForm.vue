<script setup lang="ts">

import router from "@/router"
import { authenticationsServices } from "@/services/authenticationsServices"
import { ref } from "vue"
import { useRoute } from "vue-router";
import { useAuth } from "@/composables/useAuth"

const error = ref("")
const email = ref("")
const password = ref("")
const saving = ref(false)
const route = useRoute()
const {setUser} = useAuth()

const handleLogin = async() => {
    try {
        saving.value = true
        const user = await authenticationsServices.login(email.value, password.value)
        const redirectPath = (route.query.redirect as string) || "/users"
        setUser(user)
        router.push(redirectPath)
    } catch (err) {
        if (err instanceof Error) {
            error.value = "Invalid user data"
            console.error(err.message)
        } else {
            console.error("An unknown error has occurred: ", err)
        }
    } finally {
        saving.value = false
    }
}

</script>

<template>
    <section>
        <h2>Log in</h2>
        <p class="?" >Input your info to access the platform</p>
        <form @submite.prevent=""handleLogin>
            <div class="group" style="width: 400px">
                <label for="EmailAddress">Email address:</label>
                <input id="EmailAddress" type="email" v-model="email" required />
            </div>
            <div class="group" style="width: 400px">
                <label for="Password">Password:</label>
                <input id="Password" type="text" v-model="password" required />
            </div>

            <button type="submit" :disabled="saving">{{ saving ? "Logging in, please wait" : "Log In" }}</button>
        </form>
    </section>
</template>