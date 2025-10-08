<template>
    <div>
        <div class="top">
            <!-- 关键词筛选 -->
            <el-input v-model="searchProjectName" placeholder="请输入关键词" clearable style="width: 250px"
                @keyup.enter="searchP">
                <template #prefix>
                    <el-icon>
                        <Search />
                    </el-icon>
                </template>
            </el-input>

            <el-button type="primary" @click="searchP" style="margin-left: 12px;">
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
        <div class="bottom">
            <!-- 表格 -->
            <!-- <projects v-if="activeTab === 'projects'"></projects> -->
            <el-table :data="projectData" style="width: 100%" height="480px">
                <el-table-column label="编号" align="center" width="80px">
                    <template #default="scope">
                        {{ scope.$index + 1 }}
                    </template>
                </el-table-column>
                <el-table-column prop="projectName" label="项目名称" align="center" width="200px" />
                <el-table-column prop="managerName" label="负责人" align="center" width="150px" />
                <el-table-column prop="timeLimit" label="工时(天)" align="center" width="80px" />
                <el-table-column prop="startTime" label="开始日期" align="center" width="130px" />
                <el-table-column prop="endTime" label="结束日期" align="center" width="130px" />
                <el-table-column prop="taskCompletion" label="项目进度(%)" align="center" width="110px" />
                <el-table-column label="操作" align="center">
                    <template #default="scope">
                        <el-button plain type="danger" size="small" v-if="showBtn(scope.row)"
                            @click="del(scope.row)">删除</el-button>
                        <el-button plain type="danger" size="small" disabled="true" v-else>删除</el-button>

                        <el-button plain type="primary" size="small" v-if="showBtn(scope.row)"
                            @click="changePro(scope.row)">修改</el-button>
                        <el-button plain type="primary" size="small" disabled="true" v-else>修改</el-button>

                        <el-button plain type="info" size="small" v-if="showBtn(scope.row)"
                            @click="detail(scope.row)">详情</el-button>
                        <el-button plain type="info" size="small" disabled="true" v-else>详情</el-button>
                    </template>
                </el-table-column>
            </el-table>

            <!-- 分页 -->
            <el-pagination layout="prev, pager, next" :page-size="pageSize" :total="totalSize" :current-page="pageIndex"
                @current-change="pageCode" />

            <!-- 修改对话框 -->
            <el-dialog v-model="dialogVisible" title="修改项目" width="500">
                <el-form :model="formData" :rules="rules" style="margin-left: 20px;" label-width="100px">
                    <el-form-item label="项目名称:" prop="projectName">
                        <el-input v-model="formData.projectName" placeholder="请输入项目名称" style="width: 220px;"></el-input>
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
import { Search, RefreshLeft } from '@element-plus/icons-vue'
import { reactive, ref, getCurrentInstance, onMounted, watch } from "vue"
import { useRouter } from "vue-router";
import baseUrl from "@/util/config";
import { ElIcon, ElMessage, ElMessageBox } from "element-plus";

let axios = getCurrentInstance()
let router = useRouter()
let flag = ref(true)
let projectData = ref([]);
//分页
let pageIndex = ref(1);
let pageSize = ref(8);
let totalSize = ref(0)
let tableList = () => {
    let data = {
        pageIndex: pageIndex.value,
        pageSize: pageSize.value,
        userId: Number(sessionStorage.getItem("userId"))
    }
    axios.proxy.$http.post(baseUrl.url + "project/projectList", data).then(res => {
        if (res.data.code == 200) {
            // console.log("项目", res.data.data.projectList, res.data.data.totalSize);
            projectData.value = res.data.data.projectList;
            totalSize.value = res.data.data.totalSize;
        }
    })
}


// 自定义验证
let projectName = (rule, value, callback) => {
    let reg = /[\u4E00-\u9FA5a-zA-Z0-9]{3,}/gi;
    if (value === '') {
        callback(new Error('请输入项目名'))
    } else if (!reg.test(value)) {
        callback(new Error('项目名由汉字数字字母组成,长度最少是3位'))
    }
    else {
        callback()
    }
}

let rules = reactive({
    projectName: [{ validator: projectName, trigger: 'blur' }]
})

//列表按钮操作,administrator或负责人,才可以使用
let showBtn = (row) => {
    console.log(111, row);
    if (Number(sessionStorage.getItem("userId")) == 1 || row.isShowProjectInfo == true) {
        return true
    } else {
        return false
    }
}

//删除
const del = (row) => {
    ElMessageBox.confirm(
        `确定删除项目「${row.projectName}」吗？`,
        '删除确认',
        {
            confirmButtonText: '确定删除',
            cancelButtonText: '取消',
            type: 'warning'
        }
    ).then(() => {
        // 用户确认后执行删除
        axios.proxy.$http.post(baseUrl.url + "project/delProject", { 
            projectId: row.projectId 
        }).then(res => {
            if (res.data.code == 200) {
                ElMessage.success(`项目「${row.projectName}」已删除`);
                tableList();
            } else {
                ElMessage.error(res.data.msg);
            }
        });
    }).catch(() => {
        // 用户取消操作
        ElMessage.info('操作已取消');
    });
}

//修改
let dialogVisible = ref(false)
let formData = reactive({ projectName: "", timeLimit:"", startTime: "", endTime: "" })
let projectId = ref(0);
let changePro = (row) => {
    formData.projectName = row.projectName;
    formData.timeLimit = row.timeLimit;
    formData.startTime = row.startTime;
    formData.endTime = row.endTime;
    projectId.value = row.projectId;
    dialogVisible.value = true
}

//确定按钮
let sure = () => {
    let data = {
        projectId: Number(projectId.value),
        projectName: formData.projectName,
        timeLimit: formData.timeLimit,
        startTime: formData.startTime,
        endTime: formData.endTime
    }
    axios.proxy.$http.post(baseUrl.url + "project/updateProject", data).then(res => {
        if (res.data.code == 200) {
            ElMessage.success("项目修改成功");
            tableList()
            dialogVisible.value = false
        } else {
            ElMessage.error(res.data.msg)
        }
    })
}

//详情
let detail = (row) => {
    console.log(row);
    sessionStorage.setItem("projectId", row.projectId);//项目Id
    sessionStorage.setItem("managerId", row.managerId);//项目负责人

    router.push("/proIndex/childPro")
}

//重置
const handleReset = () => {
    searchProjectName.value = '';
    pageIndex.value = 1;
    tableList()
    ElMessage.success('页面已重置');

}

//搜索
let searchProjectName = ref("")
let searchP = () => {
    let data = {
        pageIndex: pageIndex.value,
        pageSize: pageSize.value,
        projectName: searchProjectName.value,
        userId: Number(sessionStorage.getItem("userId"))
    }
    axios.proxy.$http.post(baseUrl.url + "project/searchProject", data).then(res => {
        if (res.data.code == 200) {
            // console.log("项目", res.data.data.projectList, res.data.data.totalSize);
            projectData.value = res.data.data.projectList;
            totalSize.value = res.data.data.totalSize;
        }
    })
}


//分页
let pageCode = (page) => {
    pageIndex.value = page
    searchP()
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



onMounted(() => {
    tableList()
})
</script>

<style lang="less" scoped></style>