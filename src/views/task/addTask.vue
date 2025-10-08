<template>
    <div class="item">
        <el-form :model="formData" label-width="110px">
            <el-form-item label="任务名:">
                <el-input  v-model="formData.taskName" placeholder="请输入任务名" style="width: 300px;"></el-input>
            </el-form-item>

            <el-form-item label="任务负责人:">
                <el-select  v-model="formData.managerId" placeholder="请选择负责人" size="large" style="width: 300px">
                    <template v-for="item,index in userList" :key="index">
                        <el-option 
                        :value="item.userId"
                        :label="item.userName"/>
                    </template>
                </el-select> 
            </el-form-item>

            
            <el-form-item label="比重(%):" prop="projectName">
                <el-input-number v-model="formData.prop" :min="0" :max="100-allProps"/>
            </el-form-item>

            <el-form-item label="任务工期(天):">
                <el-input-number v-model="formData.timeLimit" :min="0" :max="100" :step="10"/>
            </el-form-item>

            <el-form-item>
                <el-button plain @click="router.push('/proIndex/taskList')">取消</el-button>
                <el-button plain type="primary" @click="sure" :disabled="myFlagBtn">确定</el-button>
            </el-form-item>
        </el-form>
    </div>
</template>

<script setup>
import { reactive, ref, getCurrentInstance, onMounted, watch } from "vue"
import { useRouter } from "vue-router";
import baseUrl from "@/util/config";
import { ElIcon, ElMessage, ElMessageBox } from "element-plus";
let emits = defineEmits(["che"]);
let axios = getCurrentInstance()
let router = useRouter()


let formData = reactive({
    taskName: "",
    prop: "",
    managerId: "",
    timeLimit: ""
})

//查询项目接口
let userList = ref([])
let selectUserOfProject = ()=>{
    let data={
        projectId: Number(sessionStorage.getItem("projectId"))
    }
    axios.proxy.$http.post(baseUrl.url+"project/selectUserOfProject",data).then(res=>{
        if(res.data.code == 200){
            console.log(res.data.data.data);
            userList.value = res.data.data.data
        }else{
            ElMessage.error(res.data.msg)
        }
    })
}
selectUserOfProject()

//查询所有任务所占项目的总比重
var allProps = ref(0)
let myFlagBtn = ref(false)
let selectPropAllSubProject = ()=>{
    let data={
        subProjectId: Number(sessionStorage.getItem("subProjectId"))
    }
    axios.proxy.$http.post(baseUrl.url+"task/allPropOfTask",data).then(res=>{
        if(res.data.code == 200){
            if(res.data.data != null){
                allProps.value = res.data.data.allProp
                if(allProps.value == 100){
                    ElMessage.error("当前项目的子项目所占比重已经达到100%,无法添加子项目")
                    myFlagBtn.value = true
                }
            }
        }else{
            ElMessage.error(res.data.msg)
        }
    })
}
selectPropAllSubProject()

let sure = () =>{
    let data = {
        taskName: formData.taskName,
        prop: formData.prop,
        timeLimit: formData.timeLimit,
        managerId: formData.managerId,
        subProjectId: Number(sessionStorage.getItem("subProjectId"))
    }
    axios.proxy.$http.post(baseUrl.url+"task/addTask",data).then(res=>{
        if(res.data.code == 200){
            ElMessage.success("添加任务成功")
            router.push('/proIndex/taskList')
        }else{
            ElMessage.error(res.data.msg)
        }
    })
}

</script>

<style lang="less" scoped>

</style>