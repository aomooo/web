<template>
    <div class="container">
        <myHeader/>
        <el-tabs v-model="activeTab">
            <el-tab-pane label="项目列表" name="projects" >
                <projects></projects>
            </el-tab-pane>
            <el-tab-pane label="添加项目" name="addProject">
                <addProject @che="showFun"></addProject>
            </el-tab-pane>
        </el-tabs>
    </div>
</template>

<script>
import myHeader from '@/components/myHeader.vue';
import projects from '@/views/projects.vue';
import addProject from '@/components/addProject.vue'
export default {
    components: { projects, addProject, myHeader },
    methods: {
        showFun() {
            this.activeTab = 'projects'; 
            this.refreshProjectList(); 
        },
        refreshProjectList() {
            console.log("执行数据刷新操作");
            // 实际逻辑：调用 projects 子组件的刷新方法或重新请求接口
        }
    },
    data() {
        return {
            activeTab: 'projects', // 默认激活标签
            flag: false
        };
    }
};


//子传父
// let showFun = (a) => {
//     flag.value = a;
//     tableList()
// }

</script>

<style lang="less" scoped>
.container {
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    padding: 20px 20px 0px;
}


</style>