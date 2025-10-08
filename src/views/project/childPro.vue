<template>
    <div class="container">
        <div class="top">
            <div class="search">
                <!-- 关键词筛选 -->
                <el-input 
                    v-model="searchChildProjectName" 
                    placeholder="请输入子项目名" 
                    style="width: 250px"
                    @keyup.enter="searchChildP">
                </el-input>

                <el-button type="primary" @click="searchChildP" style="margin-left: 12px;">
                    <el-icon>
                        <search />
                    </el-icon>搜索
                </el-button>

                <el-button @click="handleReset">
                    <el-icon>
                        <RefreshLeft />
                    </el-icon>重置
                </el-button>
            </div>

            <!-- 人员 -->
            <div class="table">
                <div class="table-header">
                    <template v-for="(item, index) in userListArr">
                        <div class="table-item">
                            <span>{{ item.userName }}</span>
                            <span>{{ item.tel }}</span>
                            <span class="job" :class="{ noJob: item.workStatus == '空闲' }">{{ item.workStatus }}</span>
                        </div>
                    </template>
                    
                </div>
            </div>
        </div>
        <div class="bottom">
            <!-- 表格 -->
            <el-table :data="subProjectArr" style="width: 100%" height="480px">
                <el-table-column label="编号" align="center" width="70px">
                    <template #default="scope">
                        {{ scope.$index + 1 }}
                    </template>
                </el-table-column>
                <el-table-column prop="subProjectName" label="子项目名称" align="center" width="160px" />
                <el-table-column prop="userName" label="子项目负责人" align="center" width="130px" />
                <el-table-column prop="timeLimit" label="工时(天)" align="center" width="80px" />
                <el-table-column prop="startTime" label="开始日期" align="center" width="110px" />
                <el-table-column prop="endTime" label="结束日期" align="center" width="110px" />
                <el-table-column prop="taskCompletion" label="项目进度(%)" align="center" width="110px" />
                <el-table-column prop="prop" label="所占比重(%)" align="center" width="110px" />
                <el-table-column label="操作" align="center">
                    <template #default="scope">
                        <el-button plain type="danger" size="small" v-if="showBtn(scope.row)" @click="del(scope.row)">删除</el-button>
                        <el-button plain type="danger" size="small" disabled="true" v-else>删除</el-button>

                        <el-button plain type="primary" size="small" v-if="showBtn(scope.row)" @click="changePro(scope.row)">修改</el-button>
                        <el-button plain type="primary" size="small" disabled="true" v-else>修改</el-button>

                        <el-button plain type="info" size="small" v-if="showBtn(scope.row)" @click="detail(scope.row)">详情</el-button>
                        <el-button plain type="info" size="small" disabled="true" v-else>详情</el-button>
                    </template>
                </el-table-column>
            </el-table>

            <!-- 分页,为什么不显示 -->
            <el-row class="page">
                <el-pagination 
                layout="prev, pager, next" 
                :page-size="pageSize"
                v-model:current-page="pageIndex"
                :total="totalSize"
                @current-change="pageCode"/>
            </el-row>

            <!-- 修改对话框 -->
            <el-dialog v-model="dialogVisible" title="修改子项目" width="500">
                <el-form :model="formData" style="margin-left: 20px;" label-width="100px">
                    <el-form-item label="子项目名称:">
                        <el-input v-model="formData.childProName" placeholder="请输入子项目名称" style="width: 220px;"></el-input>
                    </el-form-item>

                    <el-form-item label="比重(%):">
                        <el-input-number v-model="myProp" :min="0" :max="100-allProps+formData.prop" @change="changeProp"/>
                    </el-form-item>

                    <el-form-item label="项目工期(天):" prop="timeLimit">
                        <el-input-number v-model.number="formData.timeLimit" :min="1" :max="100" />
                    </el-form-item>

                    <el-form-item label="开始时间:">
                        <el-date-picker v-model="formData.startTime" type="date" placeholder="请选择开始时间"
                            value-format='YYYY-MM-DD' />
                    </el-form-item>

                    <el-form-item label="结束时间:">
                        <el-date-picker v-model="formData.endTime" type="date" placeholder="请选择结束时间"
                            value-format='YYYY-MM-DD' />
                    </el-form-item>
                    <el-form-item>
                        <el-button plain @click="dialogVisible = false">取消</el-button>
                        <el-button plain type="primary" @click="sure">确定</el-button>
                    </el-form-item>
                </el-form>
            </el-dialog>
        </div>
    </div>
</template>

<script setup>
import { Loading, Search, RefreshLeft } from '@element-plus/icons-vue'
import { reactive, ref, getCurrentInstance, onMounted, watch } from "vue"
import { useLink, useRouter } from "vue-router";
import baseUrl from "@/util/config";
import { ElIcon, ElMessage, ElMessageBox } from "element-plus";
import { refresh } from 'less';

let axios = getCurrentInstance()
let router = useRouter()
//分页
let pageIndex = ref(1);
let pageSize = ref(10);
let totalSize = ref(0)
let userListArr = ref([])
let subProjectArr = ref([])

//查询项目用户接口
let userList = ref([])
let selectUserOfProject = ()=>{
    let data={
        projectId: Number(sessionStorage.getItem("projectId"))
    }
    axios.proxy.$http.post(baseUrl.url+"project/selectUserOfProject",data).then(res=>{
        if(res.data.code == 200){
            console.log(321,res.data.data.data);
            userList.value = res.data.data.data
        }else{
            ElMessage.error(res.data.msg)
        }
    })
}

selectUserOfProject()

//修改
let dialogVisible = ref(false)
let formData = reactive({ 
    childProName: "", 
    prop:"",
    managerId: "",
    subProjectName: "", 
    prop: 0,
    timeLimit: 1,
    startTime: "",
    endTime: ""
})
let subProjectId = ref(0)
let myProp = ref(0)

let changePro = (row) => {//数据回显
    formData.managerId = row.userName
    formData.childProName = row.subProjectName;
    formData.prop = row.prop
    subProjectId.value = row.subProjectId
    dialogVisible.value = true 
    myProp.value = row.prop
    formData.timeLimit = row.timeLimit; 
    formData.startTime = row.startTime; 
    formData.endTime = row.endTime;    
    
}

var allProps = ref(0)
let changeProp = ()=>{
    let data={
        projectId: Number(sessionStorage.getItem("projectId"))
    }
    axios.proxy.$http.post(baseUrl.url+"subProject/selectPropAllSubProject",data).then(res=>{
        if(res.data.code == 200){
            if(res.data.data != null){
                allProps.value = res.data.data.allProp
                if(myProp.value >= 100-allProps.value+formData.prop){
                    ElMessage.error("比重无法超出100%")
                }
            }
        }else{
            ElMessage.error(res.data.msg)
        }
    })
}

//确定按钮
let sure = () => {
    let data = {
        projectId: Number(sessionStorage.getItem("projectId")),
        prop: myProp.value,
        subProjectId: subProjectId.value,
        subProjectName: formData.childProName, 
        projectName: formData.projectName,
        timeLimit: formData.timeLimit,
        startTime: formData.startTime,
        endTime: formData.endTime
    }
    axios.proxy.$http.post(baseUrl.url + "subProject/updateSub", data).then(res => {
        if (res.data.code == 200) {
            ElMessage.success("子项目修改成功");
            childProList()
            dialogVisible.value = false
        } else {
            ElMessage.error(res.data.msg)
        }
    })
}

//查询项目详情
let childProList = () => {
    let data = {
        projectId: Number(sessionStorage.getItem("projectId")),
        pageIndex: pageIndex.value,
        pageSize: pageSize.value
    }
    axios.proxy.$http.post(baseUrl.url + "project/projectInfo", data).then(res => {
        if (res.data.code == 200) {
            userListArr.value = res.data.data.userList
            subProjectArr.value = res.data.data.subProject.subProjectList
            totalSize.value = res.data.data.subProject.subProjectTotalSize
            console.log(12345,userListArr.value, subProjectArr.value, totalSize.value)
        } else {
            ElMessage.error(res.data.msg)
        }
    })
}
childProList()

let showBtn = (row) => {
    console.log(111, row);
    if (Number(sessionStorage.getItem("userId")) == Number(row.managerId) || Number(sessionStorage.getItem("userId")) == Number(sessionStorage.getItem("managerId"))) {
        return true
    } else {
        return false
    }
}

//搜索完成
let searchChildProjectName = ref("")
let searchChildP = () => {
    let data = {
        projectId: Number(sessionStorage.getItem("projectId")),
        pageIndex: pageIndex.value,
        pageSize: pageSize.value,
        subProjectName: searchChildProjectName.value
    }
    axios.proxy.$http.post(baseUrl.url + "subProject/searchSubProject", data).then(res => {
        if (res.data.code == 200) {
            subProjectArr.value = res.data.data.subProjectList
            totalSize.value = res.data.data.subProjectTotalSize
        } else {
            ElMessage.error(res.data.msg)
        }
    })
}

//重置 完成
const handleReset = () => {
    searchChildProjectName.value = '';
    pageIndex.value = 1;
    searchChildP()
    ElMessage.success('页面已重置');

}

//删除
const del = (row) => {
    ElMessageBox.confirm(
        `确定删除子项目「${row.subProjectName}」吗？`,
        '删除确认',
        {
            confirmButtonText: '确定删除',
            cancelButtonText: '取消',
            type: 'warning'
        }
    ).then(() => {
        // 用户确认后执行删除
        axios.proxy.$http.post(baseUrl.url + "subProject/delSub", { 
            subProjectId: row.subProjectId 
        }).then(res => {
            if (res.data.code == 200) {
                ElMessage.success(`子项目「${row.subProjectName}」删除成功`);
                childProList();
            } else {
                ElMessage.error(res.data.msg);
            }
        });
    }).catch(() => {
        // 用户取消操作
        ElMessage.info('操作已取消');
    });
}

//详情
let detail=(row)=>{
    router.push({
        path:"/proIndex/taskList"
    })
    sessionStorage.setItem("childManagerId",row.managerId)//子项目负责人
    sessionStorage.setItem("subProjectId",row.subProjectId)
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

//分页
let pageCode = (page) => {
    pageIndex.value = page
    searchChildP()
}



onMounted(() => {
    childProList()
})
</script>


<style lang="less" scoped>
.table {
    height: 170px;
    width: 100%;
    border-radius: 8px;
    box-sizing: border-box;
    padding: 10px 15px;
    margin-top: 8px;
    background-color: white;
    overflow: auto;
    box-shadow: 0 5px 10px -5px #ccc;    .table-header{
        width: 100%;
        height: 90%;
        display: flex;
        flex-wrap: wrap;
        .table-item{
        width: 30%;
        height: 40px;
        line-height: 40px;
        margin: 0px 17px;
        span{
            display: inline-block;
            box-sizing: border-box;
            padding: 0px 10px;
        }
    }
    }
    
}


.bottom {
    width: 100%;
    height: 250px;
    margin-top: 8px;
}
</style>