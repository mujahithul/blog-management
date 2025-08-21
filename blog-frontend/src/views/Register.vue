<template>
  <h2>Register</h2>
  <form @submit.prevent="onSubmit" style="display:grid;gap:8px;max-width:360px;">
    <input v-model="user_name" placeholder="User name" required />
    <input v-model="email" type="email" placeholder="Email" required />
    <input v-model="password" type="password" placeholder="Password" required />
    <button>Create Account</button>
    <p v-if="err" style="color:red">{{ err }}</p>
  </form>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import api from "../api/axios";

const user_name = ref("");
const email = ref("");
const password = ref("");
const err = ref("");
const router = useRouter();

async function onSubmit() {
  err.value = "";
  try {
    await api.post("/api/auth/register", { user_name: user_name.value, email: email.value, password: password.value });
    // auto-login right after register
    const { data } = await api.post("/api/auth/login", { user_name: user_name.value, password: password.value });
    localStorage.setItem("token", data.token);
    const me = await api.get("/api/users/profile");
    localStorage.setItem("user", JSON.stringify(me.data));
    router.push("/posts");
  } catch (e) {
    err.value = e?.response?.data?.message || "Registration failed";
  }
}
</script>
