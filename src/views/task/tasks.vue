<!-- 按钮：administrator/子项目负责人
修改任务进度：任务负责人
修改任务比重：子项目负责人
任务名称：子项目负责人/administrator
-->

<template>
    <div class="item">
        <div class="top">
            <!-- 关键词筛选 -->
            <el-input v-model="searchTask" placeholder="请输入子项目名" clearable style="width: 250px"
                @keyup.enter="searchTaskList">
            </el-input>

            <el-button type="primary" @click="searchTaskList" style="margin-left: 12px;">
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
            <el-table :data="taskData" style="width: 100%" height="480px">
                <el-table-column label="编号" align="center" width="80px">
                    <template #default="scope">
                        {{ scope.$index + 1 }}
                    </template>
                </el-table-column>
                <el-table-column prop="taskName" label="任务名称" align="center" width="200px" />
                <el-table-column prop="managerName" label="任务负责人" align="center" width="150px" />
                <el-table-column prop="timeLimit" label="工时(天)" align="center" width="80px" />
                <el-table-column label="所占比重(%)" align="center">
                    <template #default="scope">
                        <el-progress type="circle" :percentage="scope.row.prop" width="60" />
                    </template>
                </el-table-column>
                <el-table-column label="任务进度(%)" align="center">
                    <template #default="scope">
                        <el-progress type="circle" :percentage="scope.row.taskCompletion"
                            @click="changeTaskCompletion(scope.row)" width="60" />
                    </template>
                </el-table-column>
                <el-table-column label="操作" align="center">
                    <template #default="scope">
                        <el-button plain type="danger" size="small" v-if="showBtn(scope.row)"
                            @click="del(scope.row)">删除</el-button>
                        <el-button plain type="danger" size="small" disabled="true" v-else>删除</el-button>

                        <el-button plain type="primary" size="small" v-if="showBtn(scope.row)"
                            @click="changePro(scope.row)">修改</el-button>
                        <el-button plain type="primary" size="small" disabled="true" v-else>修改</el-button>
                    </template>
                </el-table-column>
            </el-table>

            <!-- 分页 -->
            <el-pagination layout="prev, pager, next" :page-size="pageSize" :total="totalSize"
                v-model:current-page="pageIndex" @current-change="pageCode" />

            <!-- 模态框 修改任务进度 -->
            <el-dialog v-model="dialogVisible" title="修改任务进度" width="500">
                <el-form :model="formData" style="margin-left: 20px;" label-width="100px">
                    <el-form-item label="任务进度(%):">
                        <el-input-number v-model="formData.taskCompletion" :min="0" :max="100"
                            :disabled="changeTaskC()" style="width: 220px;"></el-input-number>
                    </el-form-item>
                    <el-form-item>
                        <el-button plain @click="dialogVisible = false">取消</el-button>
                        <el-button plain type="primary" @click="sureTaskCompletion"
                            :disabled="changeTaskC()">确定</el-button>
                    </el-form-item>
                </el-form>
            </el-dialog>

            <!-- 修改按钮 -->
            <el-dialog v-model="dialogVisible1" title="修改任务进度" width="500">
                <el-form :model="formData1" style="margin-left: 20px;" label-width="100px">
                    <el-form-item label="任务名称:">
                        <el-input v-model="formData1.taskName" placeholder="请输入任务名称" :disabled="changeTaskName()"
                            style="width: 220px;"></el-input>
                    </el-form-item>

                    <el-form-item label="子项目负责人:">
                        <el-select v-model="formData1.managerName" placeholder="请选择子项目负责人" size="large"
                            style="width: 300px">
                            <template v-for="item, index in userList" :key="index">
                                <el-option :value="item.userId" :label="item.userName" />
                            </template>
                        </el-select>
                    </el-form-item>

                    <el-form-item label="任务比重(%):">
                        <el-input-number v-model="myProps" :min="0" :max="100 - allProps + formData1.prop"
                            :disabled="changeTaskProp()" @change="changeA()" style="width: 220px;"></el-input-number>
                    </el-form-item>
                    <el-form-item>
                        <el-button plain @click="dialogVisible1 = false">取消</el-button>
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
import { ElIcon, ElMessage,ElMessageBox } from "element-plus";
import { number } from 'echarts';
let axios = getCurrentInstance()
let router = useRouter()
let taskData = ref([]);
//分页
let pageIndex = ref(1);
let pageSize = ref(4);
let totalSize = ref(0)
let taskListFun = () => {
    let data = {
        subProjectId: Number(sessionStorage.getItem("subProjectId")),
        pageIndex: pageIndex.value,
        pageSize: pageSize.value
    }
    axios.proxy.$http.post(baseUrl.url + "task/taskList", data).then(res => {
        if (res.data.code == 200) {
            taskData.value = res.data.data.taskList;
            totalSize.value = res.data.data.totalSize;
        } else {
            ElMessage.error(res.data.msg)
        }
    })
}
taskListFun()
//搜索
let searchTask = ref("")
let searchTaskList = () => {
    let data = {
        subProjectId: Number(sessionStorage.getItem("subProjectId")),
        pageIndex: pageIndex.value,
        pageSize: pageSize.value,
        taskName: searchTask.value
    }
    axios.proxy.$http.post(baseUrl.url + "task/searchTask", data).then(res => {
        if (res.data.code == 200) {
            taskData.value = res.data.data.taskList;
            totalSize.value = res.data.data.totalSize;
        } else {
            ElMessage.error(res.data.msg)
        }
    })
}
// 按钮权限
let showBtn = (row) => {
    if (Number(sessionStorage.getItem("userId")) == 1 //超级管理员
        || Number(sessionStorage.getItem("userId")) == Number(sessionStorage.getItem("childManagerId"))) {
            return true
    } else {
        return false
    }
}


//重置
const handleReset = () => {
    searchTask.value = '';
    pageIndex.value = 1;
    taskListFun()
    ElMessage.success('页面已重置');

}

//删除
let del = (row) => {
    ElMessageBox.confirm(
        `确定删除任务「${row.taskName}」吗？`,
        '删除确认',
        {
            confirmButtonText: '确定删除',
            cancelButtonText: '取消',
            type: 'warning'
        }
    ).then(() => {
        // 确认删除后调用原删除逻辑
        axios.proxy.$http.post(baseUrl.url + "task/delTask", { 
            taskId: Number(row.taskId) 
        }).then(res => {
            if (res.data.code === 200) {
                ElMessage.success(`任务「${row.taskName}」已删除`);
                taskListFun();
            }
        })
    }).catch(() => {
        ElMessage.info('操作已取消');
    });
}

//修改任务进度
let dialogVisible = ref(false);
let formData = reactive({ taskCompletion: "" });
let taskId = ref(0);
let taskManagerId = ref(0)
//任务进度回显
let changeTaskCompletion = (row) => {
    console.log(3333, row)
    taskManagerId.value = row.managerId
    formData.taskCompletion = row.taskCompletion;
    taskId.value = row.taskId
    //存放任务负责人的id
    sessionStorage.setItem("taskManagerId", row.managerId)
    dialogVisible.value = true
}
//修改任务进度（仅任务负责人)
let changeTaskC = () => {
    if (Number(sessionStorage.getItem("userId")) == Number(sessionStorage.getItem("taskManagerId"))) {
        return false
    } else {
        return true
    }
}
let sureTaskCompletion = () => {
    let data = {
        subProjectId: Number(sessionStorage.getItem("subProjectId")),
        taskCompletion: formData.taskCompletion,
        taskId: Number(taskId.value),
        projectId: Number(sessionStorage.getItem("projectId"))
    }
    axios.proxy.$http.post(baseUrl.url + "task/updateTaskCompletion", data).then(res => {
        if (res.data.code == 200) {
            
            ElMessage.success("修改任务进度成功")
            taskListFun()
            dialogVisible.value = false
        } else {
            dialogVisible.value = false
            ElMessage.error(res.data.msg)
        }
    })
}

//负责人
let userList = ref([])
let userListOfManager = () => {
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

//修改人物比重
let dialogVisible1 = ref(false);
let formData1 = reactive({ taskName: "", prop: "", managerId: "", managerName: "" });
let myProps = ref(0)
let changePro = (row) => {
    formData1.taskName = row.taskName
    formData1.prop = row.prop
    formData1.managerName = row.managerName
    formData1.managerId = row.managerId
    taskId.value = row.taskId
    myProps.value = row.prop
    dialogVisible1.value = true
}
//修改任务比重（仅子任务负责人)
let changeTaskProp = () => {
    if (Number(sessionStorage.getItem("userId")) == Number(sessionStorage.getItem("childManagerId"))) {
        return false
    } else {
        return true
    }
}
//任务名称子项目负责人和管理员可以改
let changeTaskName = () => {
    if (Number(sessionStorage.getItem("userId")) == 1 || Number(sessionStorage.getItem("userId")) == Number(sessionStorage.getItem("childManagerId"))) {
        return false
    } else {
        return true
    }
}

var allProps = ref(0)
//获取任务总比重100%
let changeA = () => {
    let data = {
        subProjectId: Number(sessionStorage.getItem("subProjectId"))
    }
    axios.proxy.$http.post(baseUrl.url + "task/allPropOfTask", data).then(res => {
        if (res.data.code == 200) {
            if (res.data.data != null) {
                allProps.value = res.data.data.allProp
                if (myProps.value >= 100 - allProps.value + formData1.prop) {
                    ElMessage.error("总比重无法超出100%")
                }
            }
        } else {
            ElMessage.error(res.data.msg)
        }
    })
}

//修改任务按钮
let sure = () => {
    // 根据姓名查找对应的ID
    const selectedUser = userList.value.find(user => user.userName === formData1.managerName);

    let data = {
        taskId: Number(taskId.value),
        taskName: formData1.taskName,
        managerId: selectedUser ? selectedUser.userId : formData1.managerId,
        prop: myProps.value
    }

    axios.proxy.$http.post(baseUrl.url + "task/updateTask", data).then(res => {
        if (res.data.code == 200) {
            ElMessage.success("任务修改成功")
            taskListFun()
            dialogVisible1.value = false
        } else {
            dialogVisible1.value = false
            ElMessage.error(res.data.msg)
        }
    });
};

//分页
let pageCode = (page) => {
    pageIndex.value = page
    searchTaskList()
}

onMounted(() => {
    userListOfManager()
})
</script>

<style lang="less" scoped></style>