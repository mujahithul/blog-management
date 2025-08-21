<template>
  <h2>Profile</h2>
  <form @submit.prevent="save" style="display:grid;gap:8px;max-width:360px;">
    <label>User name <input v-model="user_name" placeholder="User name" /></label>
    <label>Email <input v-model="email" placeholder="Email" type="email" /></label>
    <label>New password (optional) <input v-model="password" type="password" /></label>
    <button>Save</button>
    <p v-if="ok" style="color:green">{{ ok }}</p>
    <p v-if="err" style="color:red">{{ err }}</p>
  </form>
</template>

<script setup>
import { ref, onMounted } from "vue";
import api from "../api/axios";
const user_name = ref(""); const email = ref(""); const password = ref("");
const ok = ref(""); const err = ref("");

onMounted(async () => {
  try {
    const { data } = await api.get("/api/users/profile");
    user_name.value = data.user_name || "";
    email.value = data.email || "";
  } catch { err.value = "Failed to load profile"; }
});

async function save() {
  ok.value = ""; err.value = "";
  try {
    const payload = { user_name: user_name.value, email: email.value };
    if (password.value) payload.password = password.value;
    await api.put("/api/users/profile", payload);
    ok.value = "Saved!";
    password.value = "";
    // keep local cache fresh
    localStorage.setItem("user", JSON.stringify({ user_name: user_name.value, email: email.value }));
  } catch (e) {
    err.value = e?.response?.data?.message || "Save failed";
  }
}
</script>
