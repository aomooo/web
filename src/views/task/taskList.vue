<template>
    <div class="container">
        <myTaskHeader/>
        <el-tabs v-model="activeTab">
            <el-tab-pane label="任务列表" name="tasks">
                <tasks></tasks>
            </el-tab-pane>
            <el-tab-pane label="添加任务" name="addTask">
                <addTask></addTask>
            </el-tab-pane>
        </el-tabs>
    </div>
</template>

<script>
import tasks from '@/views/task/tasks.vue';
import addTask from '@/views/task/addTask.vue';
import myTaskHeader from '@/components/myTaskHeader.vue';

export default {
    components: { 
        tasks, 
        addTask,
        myTaskHeader
    },

    data() {
        return {
            activeTab: 'tasks' // 默认激活标签
        };
    },
    // created() {
    //     this.router = useRouter(); // 在 created 生命周期初始化
    // }
}
</script>

<style lang="less" scoped>
.container {
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    padding: 20px 20px 0px;
}
</style>