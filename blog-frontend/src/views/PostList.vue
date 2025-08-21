<template>
  <div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap;">
    <input v-model="q" placeholder="Search title/content..." @keyup.enter="load" />
    <select v-model="status" @change="load">
      <option value="">Any status</option>
      <option>Draft</option>
      <option>Published</option>
    </select>
    <select v-model="category" @change="load">
      <option value="">Any category</option>
      <option>Personal</option>
      <option>Tech</option>
      <option>Travel</option>
      <option>Food</option>
    </select>
    <button @click="load">Filter</button>

    <RouterLink v-if="isAuth" to="/posts/new" style="margin-left:auto">+ New</RouterLink>
  </div>

  <div v-if="loading">Loading...</div>
  <div v-else-if="items.length===0">No posts.</div>

  <div v-for="p in items" :key="p.post_id"
       style="padding:12px;border:1px solid #eee;border-radius:8px;margin-bottom:10px;">
    <h3 style="margin:0 0 6px;">{{ p.post_title }}</h3>
    <small>{{ p.category || '—' }} · {{ p.status }} ·
      {{ new Date(p.created_date).toLocaleString() }}</small>
    <p style="margin:6px 0 0;">
      <RouterLink :to="`/posts/${p.post_id}/edit`">Edit</RouterLink>
    </p>
  </div>

  <div style="display:flex;gap:8px;margin-top:10px;">
    <button :disabled="page<=1" @click="page--; load()">Prev</button>
    <div>Page {{ page }}</div>
    <button :disabled="items.length<limit" @click="page++; load()">Next</button>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { RouterLink } from "vue-router";
import api from "../api/axios";

const items = ref([]);
const q = ref(""); const status = ref(""); const category = ref("");
const page = ref(1); const limit = 10;
const loading = ref(false);
const isAuth = computed(() => !!localStorage.getItem("token"));

async function load() {
  loading.value = true;
  try {
    const { data } = await api.get("/api/posts", {
      params: { q: q.value, status: status.value, category: category.value, page: page.value, limit }
    });
    items.value = data;
  } finally {
    loading.value = false;
  }
}
onMounted(load);
</script>
