<template>
    <div class="item">
        <div class="content">
            <span>项目组成员:</span>
            <el-transfer v-model="userIds" :data="peoples" style="margin: 10px;"/>
            <div class="btns" style="margin: 10px;">
                <el-button plain @click="router.push('/proIndex/childPro')">取消</el-button>
                <el-button plain type="primary" @click="sure">确定</el-button>
            </div>
        </div>
    </div>
</template>

<script setup>
    import baseUrl from '@/util/config';
    import { ElMessage } from 'element-plus';
    import { reactive,getCurrentInstance,ref,onMounted } from 'vue';
    import { useRouter } from 'vue-router';
    let axios = getCurrentInstance()
    let router = useRouter()
    let userIds = ref([]);
    let peoples = ref([]);
    let userList = ref([]);


    //查询无工作用户接口
    let userListOfNotWork = ()=>{
        let data = {
            projectId: Number(sessionStorage.getItem("projectId"))
        };
        axios.proxy.$http.post(baseUrl.url+"user/userListOfNotWork",data).then(res=>{
            if(res.data.code == 200){
                userList.value = res.data.data
                userList.value.forEach(v=>{
                    peoples.value.push({
                        key: v.userId,
                        label: v.userName
                    })
                })
            }else{
                ElMessage.error(res.data.msg)
            }
        })
    }
    userListOfNotWork()

    //确认按钮
    let sure = ()=>{
        let data = {
            projectId: Number(sessionStorage.getItem("projectId")),
            userIds: userIds.value
        };
        axios.proxy.$http.post(baseUrl.url+"project/addProjectUserGroup",data).then(res=>{
            if(res.data.code == 200){
                ElMessage.success("添加项目组成员成功")
                router.push('/proIndex/childPro')
            }else{
                ElMessage.error(res.data.msg)
            }
        })
    }

</script>

<style lang="less" scoped>
.item{
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    padding: 0px 20px 20px;

}
</style>