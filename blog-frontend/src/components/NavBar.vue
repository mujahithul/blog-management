<template>
  <nav class="p-4 bg-gray-800 text-white flex justify-between">
    <div class="font-bold text-lg">📝 Blog</div>
    <div class="space-x-4">
      <!-- Show when NOT logged in -->
      <template v-if="!isLoggedIn">
        <RouterLink to="/login">Login</RouterLink>
        <RouterLink to="/register">Register</RouterLink>
      </template>

      <!-- Show when logged in -->
      <template v-else>
        <RouterLink to="/posts">Posts</RouterLink>
        <RouterLink to="/profile">Profile</RouterLink>
        <button @click="logout" class="bg-red-500 px-2 py-1 rounded">Logout</button>
      </template>
    </div>
  </nav>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter, RouterLink } from "vue-router";

const router = useRouter();
const isLoggedIn = ref(false);

onMounted(() => {
  isLoggedIn.value = !!localStorage.getItem("token");
});

function logout() {
  localStorage.removeItem("token");
  isLoggedIn.value = false;
  router.push("/login");
}
</script>

<style scoped>
nav a {
  text-decoration: none;
}
</style>
