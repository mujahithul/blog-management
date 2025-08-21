<template>
  <h2>{{ isEdit ? "Edit Post" : "New Post" }}</h2>

  <form @submit.prevent="onSubmit" style="display:grid;gap:8px;max-width:600px;">
    <label>
      Post Title
      <input v-model="post_title" placeholder="Post Title" required />
    </label>

    <label>
      Content
      <textarea v-model="content" rows="6" placeholder="Write your post..." required></textarea>
    </label>

    <label>
      Category
      <select v-model="category" required>
        <option disabled value="">Select one</option>
        <option>Personal</option>
        <option>Tech</option>
        <option>Travel</option>
        <option>Food</option>
      </select>
    </label>

    <label>Status</label>
    <div>
      <label><input type="radio" value="Draft" v-model="status" /> Draft</label>
      <label style="margin-left:12px;"><input type="radio" value="Published" v-model="status" /> Published</label>
    </div>

    <div style="display:flex;gap:8px;">
      <button>{{ isEdit ? "Update" : "Create" }}</button>
      <button v-if="isEdit" type="button" @click="remove" style="background:#eee;">Delete</button>
    </div>

    <p v-if="msg" style="color:green">{{ msg }}</p>
    <p v-if="err" style="color:red">{{ err }}</p>
  </form>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import api from "../api/axios";

const route = useRoute(); const router = useRouter();
const id = route.params.id;
const isEdit = computed(() => !!id);

const post_title = ref(""); const content = ref("");
const category = ref(""); const status = ref("Draft");
const msg = ref(""); const err = ref("");

onMounted(async () => {
  if (isEdit.value) {
    try {
      const { data } = await api.get(`/api/posts/${id}`);
      post_title.value = data.post_title;
      content.value = data.content;
      category.value = data.category || "";
      status.value = data.status || "Draft";
    } catch { /* ignore */ }
  }
});

async function onSubmit() {
  msg.value = ""; err.value = "";
  try {
    const payload = { post_title: post_title.value, content: content.value, category: category.value, status: status.value };
    if (isEdit.value) {
      await api.put(`/api/posts/${id}`, payload);
      msg.value = "Updated!";
    } else {
      await api.post("/api/posts", payload);
      router.push("/posts");
    }
  } catch (e) {
    err.value = e?.response?.data?.message || "Save failed";
  }
}

async function remove() {
  if (!confirm("Delete this post?")) return;
  try {
    await api.delete(`/api/posts/${id}`);
    router.push("/posts");
  } catch (e) {
    err.value = e?.response?.data?.message || "Delete failed";
  }
}
</script>
