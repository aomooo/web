import { createRouter, createWebHistory } from "vue-router";
import Index from "../views/Index.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      component: Index,
      redirect: "/home", //默认渲染的子组件
      children: [
        {
          path: "/welcome",
          component: () => import("../views/welcome.vue"),
        },
        {
          path: "/home",
          component: () => import("../views/Home.vue"),
        },
        {
          path: "/proIndex",
          component: () => import("../views/project/proIndex.vue"),
          redirect: "/proIndex/projectList", //默认渲染的子组件
          children: [
            {
              path: "/proIndex/projectList",
              component: () => import("../views/project/projectList.vue"),
            },
            {
              path: "/proIndex/childPro",
              component: () => import("../views/project/childList.vue"),
            },
            {
              path: "/proIndex/addChildPro",
              component: () => import("../views/project/addChildPro.vue"),
            },
            {
              path: "/proIndex/addChildPeople",
              component: () => import("../views/project/addChildPeople.vue"),
            },
            {
              path: "/proIndex/taskList",
              component: () => import("../views/task/taskList.vue"),
            },
            {
              path: "/proIndex/addTask",
              component: () => import("../views/task/addTask.vue"),
            },
          ],
        },
      ],
    },
    {
      path: "/Login",
      name: "Login",
      component: () => import("../views/Login.vue"),
    },
  ],
});
//通过路由守卫判断当前用户是否登录
router.beforeEach((to) => {
  if (to.name != "Login" && !sessionStorage.getItem("userName")) {
    return {
      name: "Login",
    };
  }
});
export default router;
