<script setup lang="ts">
import { ref, onMounted, watch} from "vue";
import {usersServices} from "@/services/usersServices"
import type { RegisterUser } from "@/types/User"
import router from "@/router"

const props = defineProps<{
    userId?: string | null
}>()

const emit = defineEmits<{
    saved:[]
}>()

const error = ref("")
const saving = ref(false)

function emptyUser(): RegisterUser {
    return {
        UserName: "",
        EmailAddress: "",
        Password: "",
        PasswordConfirmation: "",
        language: "",
        region: "",
        playTime: "",
        comm_style: ""
    };
}

const form = ref<RegisterUser>(emptyUser())

    async function register() {
    saving.value = true;
    error.value = "";

    try {
        await usersServices.register(form.value);
        router.replace("/login");

    } catch (err) {
        error.value = "Saving has failed";

        if (err instanceof Error) {
            console.error(err.message);
        } else {
            console.error("An unknown error has occurred: ", err);
        }

    } finally {
        saving.value = false;
    }
}



</script>

<template>
    <section>
        <div class="background">
            <div class="window glass active" style="max-width: 100%">
                <div class="title-bar">
                    <div class="title-bar-text">Please Register!</div>
                    <div class="title-bar-controls">
                        <button aria-label="Minimize"></button>
                        <button aria-label="Close"></button>
                    </div>
                </div>
                <div class="window-body has-space">
    <h2>Input your data:</h2>

    <form @submit.prevent="register">
        <div class="group" style="width: 400px">
            <label for="EmailAddress">Email address:</label>
            <input id="EmailAddress" type="email" v-model="form.EmailAddress" required />
        </div>

        <div class="group" style="width: 400px">
            <label for="UserName">User name:</label>
            <input id="UserName" v-model="form.UserName" required />
        </div>

        <div class="group" style="width: 400px">
            <label for="Password">Input new password:</label>
            <input id="Password" type="password" v-model="form.Password" required />
        </div>

        <div class="group" style="width: 400px">
            <label for="PasswordConfirmation">Confirm password:</label>
            <input id="PasswordConfirmation" type="password" v-model="form.PasswordConfirmation" required />
        </div>

        <div class="group" style="width: 400px">
            <label for="language">Language:</label>
            <input id="language" v-model="form.language" required />
        </div>

        <div class="group" style="width: 400px">
            <label for="region">Region:</label>
            <input id="region" v-model="form.region" required />
        </div>

        <div class="group" style="width: 400px">
            <label for="playTime">Play time:</label>
            <input id="playTime" v-model="form.playTime" required />
        </div>

        <div class="group" style="width: 400px">
            <label for="comm_style">Communication style:</label>
            <input id="comm_style" v-model="form.comm_style" required />
        </div>

        <p v-if="error" style="color: red">
            {{ error }}
        </p>

        <div class="group" style="width: 400px">
            <button type="submit" :disabled="saving">
                {{ saving ? "Registering user, please hold" : "Register" }}
            </button>
        </div>
    </form>
</div>
            </div>
        </div>
    </section>
</template>