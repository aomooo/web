<template>
    <div class="container">
        <myChildHeader/>
        <el-tabs v-model="activeTab">
            <el-tab-pane label="子项目" name="childPro">
                <childPro></childPro>
            </el-tab-pane>
            <el-tab-pane label="添加子项目" name="addChildPro">
                <addChildPro></addChildPro>
            </el-tab-pane>
            <el-tab-pane label="添加项目组成员" name="addChildPeople">
                <addChildPeople></addChildPeople>
            </el-tab-pane>
        </el-tabs>
    </div>
</template>

<script>
import childPro from '@/views/project/childPro.vue'
import myChildHeader from '@/components/myChildHeader.vue';
import addChildPro from '@/views/project/addChildPro.vue';
import addChildPeople from '@/views/project/addChildPeople.vue';

export default {
    components: { 
        // childPro: () => import('@/views/project/childPro.vue'), 
        childPro,
        addChildPro, 
        addChildPeople,
        myChildHeader 
    },

    data() {
        return {
            activeTab: 'childPro' // 默认激活标签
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