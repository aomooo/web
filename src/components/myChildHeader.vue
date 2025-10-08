<template>
    <div class="header">
        <div></div>
        <div>
            <span @click="router.push('/proIndex/projectList')">返回</span>
        </div>
    </div>
</template>

<script>
import { useRouter } from 'vue-router';

export default {
    setup() {
        const router = useRouter()
        return { 
            router
        }
    }
};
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