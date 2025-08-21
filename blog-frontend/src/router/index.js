import { createRouter, createWebHistory } from "vue-router";

import Login from "../views/Login.vue";
import Register from "../views/Register.vue";
import PostList from "../views/PostList.vue";   // we'll add this next
import PostForm from "../views/PostForm.vue";   // we'll add this next
import Profile from "../views/Profile.vue";     // we'll add this next

const routes = [
  { path: "/", redirect: "/posts" },
  { path: "/login", component: Login, meta: { guest: true } },
  { path: "/register", component: Register, meta: { guest: true } },
  { path: "/posts", component: PostList },
  { path: "/posts/new", component: PostForm, meta: { auth: true } },
  { path: "/posts/:id/edit", component: PostForm, meta: { auth: true } },
  { path: "/profile", component: Profile, meta: { auth: true } },
];

const router = createRouter({ history: createWebHistory(), routes });

// simple guard
router.beforeEach((to) => {
  const token = localStorage.getItem("token");
  const isAuth = !!token;
  if (to.meta.auth && !isAuth) return "/login";
  if (to.meta.guest && isAuth) return "/posts";
});

export default router;
