import './assets/common.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
// 引入axios和vueaxios
import Axios from "axios"
import VueAxios from "vue-axios"
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
const app = createApp(App)

app.use(router)
app.use(VueAxios,Axios)
app.use(ElementPlus)
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}
app.mount('#app')
