<template>
    <div class="header">
        <div></div>
        <div>
            <span>{{ userName }}</span>
            <span @click="goback">
                退出</span>
        </div>
    </div>
</template>

<script setup>
    import { ElMessage } from 'element-plus';
    import { useRouter } from 'vue-router';
    let router = useRouter()
    let userName = sessionStorage.getItem("userName")
    let goback=()=>{
        router.push("/Login");
        ElMessage.success("退出登录")
        sessionStorage.clear()
    }
</script>

<style lang="less" scoped>
    .header{
        width: 100%;
        height: 5%;
        display: flex;
        justify-content: space-between;
        span{
            margin-left:20px;
            font-size: 22px;
            font-weight: 700;
        }
    }
</style>