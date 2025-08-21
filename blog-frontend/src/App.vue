<template>
  <div style="max-width:960px;margin:24px auto;padding:0 16px;">
    <NavBar />
    <router-view />
  </div>
</template>

<script setup>
import NavBar from "./components/NavBar.vue";
</script>
