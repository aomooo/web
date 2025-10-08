<template>
    <div class="item">
        <el-form ref="myForm" :rules="rules" :model="formData" label-width="110px">
            <el-form-item label="子项目名称:">
                <el-input  v-model="formData.childProName" placeholder="请输入子项目名称" style="width: 300px;"></el-input>
            </el-form-item>

            <el-form-item label="子项目负责人:">
                <el-select  v-model="formData.managerId" placeholder="请选择负责人" size="large" style="width: 300px">
                    <template v-for="item,index in userList" :key="index">
                        <el-option 
                        :value="item.userId"
                        :label="item.userName"/>     
                    </template>
                </el-select> 
            </el-form-item>

            
            <el-form-item label="比重(%):" prop="projectName">
                <el-input-number v-model="formData.prop" :min="0" :max="100-allProps" :step="10"/>
            </el-form-item>

            <el-form-item label="子项目工期(天):">
                <el-input-number v-model="formData.timeLimit" :min="0" :max="100" :step="10"/>
            </el-form-item>

            <el-form-item label="开始时间:">
                <el-date-picker
                    v-model="formData.startTime"
                    type="data"
                    placeholder="请选择开始时间"
                    value-format = 'YYYY-MM-DD'
                />            
            </el-form-item>

            <el-form-item label="结束时间:">
                <el-date-picker
                    v-model="formData.endTime"
                    type="data"
                    placeholder="请选择结束时间"
                    value-format = 'YYYY-MM-DD'
                />            
            </el-form-item>
            <el-form-item>
                <el-button plain @click="router.push('/proIndex/childPro')">取消</el-button>
                <el-button plain type="primary" @click="sure(myForm)" :disabled="myFlagBtn">确定</el-button>
            </el-form-item>
        </el-form>
    </div>
</template>

<script setup>
import { reactive, ref, getCurrentInstance, onMounted, watch } from "vue"
import { useRouter } from "vue-router";
import baseUrl from "@/util/config";
import { ElIcon, ElMessage, ElMessageBox } from "element-plus";

let axios = getCurrentInstance()
let router = useRouter()


let formData = reactive({
    childProName: "",
    prop: "",
    managerId: "",
    timeLimit: "",
    startTime: "",
    endTime: ""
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

//查询所有子项目的总比重
let allProps = ref(0)
let myFlagBtn = ref(false)
let selectPropAllSubProject = ()=>{
    let data={
        projectId: Number(sessionStorage.getItem("projectId"))
    }
    axios.proxy.$http.post(baseUrl.url+"subProject/selectPropAllSubProject",data).then(res=>{
        if(res.data.code == 200){
            console.log(res.data.data);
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

//点击确定
let sure = ()=>{
    let data={
        projectId: Number(sessionStorage.getItem("projectId")),
        startTime: formData.startTime,
        prop: formData.prop,
        subProjectName: formData.childProName,
        endTime: formData.endTime,
        timeLimit: formData.timeLimit,
        managerId: formData.managerId
    }
    axios.proxy.$http.post(baseUrl.url+"subProject/addSubProject",data).then(res=>{
        if(res.data.code == 200){
            ElMessage.success("添加子项目成功");
            router.push('/proIndex/childPro')
        }else{
            ElMessage.error(res.data.msg)
        }
    })
}


// 联动计算逻辑
const isUpdating = ref(false) // 防止循环更新的标志

// 日期格式化工具
const formatDate = (date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}

// 监听开始时间和工期的变化
watch([() => formData.startTime, () => formData.timeLimit],
    ([start, days]) => {
        if (isUpdating.value || !start || !days) return

        isUpdating.value = true
        try {
            const startDate = new Date(start)
            // 计算结束时间：开始时间 + (工期-1)天
            const endDate = new Date(startDate)
            endDate.setDate(startDate.getDate() + parseInt(days) - 1)
            formData.endTime = formatDate(endDate)
        } finally {
            isUpdating.value = false
        }
    }
)

// 监听结束时间的变化
watch(() => formData.endTime,
    (end) => {
        if (isUpdating.value || !formData.startTime || !end) return

        isUpdating.value = true
        try {
            const startDate = new Date(formData.startTime)
            const endDate = new Date(end)

            // 计算工期天数：结束时间 - 开始时间 + 1
            const timeDiff = endDate.getTime() - startDate.getTime()
            const daysDiff = Math.floor(timeDiff / (1000 * 3600 * 24)) + 1

            // 确保工期不小于1天
            formData.timeLimit = daysDiff >= 1 ? daysDiff : 1
        } finally {
            isUpdating.value = false
        }
    }
)
</script>

<style lang="less" scoped>
.item .el-input, 
.item .el-select, 
.item .el-input-number,
.item .el-date-picker {
    width: 30% !important;
}
</style>