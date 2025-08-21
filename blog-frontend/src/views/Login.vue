<template>
  <h2>Login</h2>
  <form @submit.prevent="onSubmit" style="display:grid;gap:8px;max-width:360px;">
    <input v-model="user_name" placeholder="User name" required />
    <input v-model="password" type="password" placeholder="Password" required />
    <button>Login</button>
    <p v-if="err" style="color:red">{{ err }}</p>
  </form>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import api from "../api/axios";

const user_name = ref("");
const password = ref("");
const err = ref("");
const router = useRouter();

async function onSubmit() {
  err.value = "";
  try {
    const { data } = await api.post("/api/auth/login", { user_name: user_name.value, password: password.value });
    localStorage.setItem("token", data.token);
    // fetch profile so navbar can show user
    const me = await api.get("/api/users/profile");
    localStorage.setItem("user", JSON.stringify(me.data));
    router.push("/posts");
  } catch (e) {
    err.value = e?.response?.data?.message || "Login failed";
  }
}
</script>
