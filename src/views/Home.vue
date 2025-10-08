<template>
    <el-row class="container">
        <myHeader />
        <el-col class="content">
            <div class="top">
                <div class="top-left">
                    <div style="width:100%;height:280px;" ref="myEcharts"></div>
                </div>
                <div class="top-right">
                    <h4>我的任务</h4>
                    <div class="task-content">
                        <div v-if="currentUserTask" class="pro">
                            <el-button text>{{ currentUserTask.projectName }}</el-button>
                            <el-progress :percentage="currentProgress" status="success" :text-inside="true"
                                stroke-width="20" striped />
                        </div>
                        <div v-else class="free-status">
                            无任务
                        </div>
                    </div>
                </div>
            </div>
            <div class="bottom">
                <el-table :data="tableData" style="width: 100%">
                    <el-table-column label="编号" align="center">
                        <template #default="scope">
                            {{ scope.$index + 1 }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="userName" label="用户名" align="center" />
                    <el-table-column prop="tel" label="联系方式" align="center" />
                    <el-table-column prop="workStatus" label="工作状态" align="center">
                        <template #default="scope">
                            <span class="job" :class="{ noJob: scope.row.workStatus == '空闲' }">
                                {{ scope.row.workStatus }}</span>
                        </template>
                    </el-table-column>
                    <el-table-column prop="projectName" label="所属项目" align="center" />
                </el-table>
            </div>
        </el-col>
    </el-row>
</template>

<script setup>
import myHeader from '@/components/myHeader.vue';
import { ref, getCurrentInstance, onMounted } from "vue"
import { useRouter } from "vue-router";
import baseUrl from "@/util/config";
import { ElMessage } from "element-plus";
import * as echarts from 'echarts';

const router = useRouter();
const axios = getCurrentInstance().proxy;

// 用户任务相关
const currentUserTask = ref(null);
const currentProgress = ref(0);

// 表格和图表数据
const tableData = ref([]);
const projectList = ref([]);
const numX = ref([]);
const numY = ref([]);

// 获取当前登录用户ID
const getUserId = () => {
    return Number(sessionStorage.getItem("userId") || localStorage.getItem("userId"));
};

// 封装列表渲染
const tableList = () => {
    const data = { userId: getUserId() };

    axios.$http.post(baseUrl.url + "project/indexData", data).then(res => {
        if (res.data.code === 200) {
            const { userList = [], projectList: projects = [] } = res.data.data;

            tableData.value = userList;
            projectList.value = projects;

            // 更新图表数据
            projectList.value.forEach(project => {
                numX.value.push(project.projectName);
                numY.value.push(project.taskCompletion);
            });

            // 渲染图表
            myE(numX.value, numY.value);

            // 查找当前用户的任务
            findCurrentUserTask();
            console.log("API 响应后 currentUserTask:", currentUserTask.value);
            console.log("API 响应后 currentProgress:", currentProgress.value);

        }
    }).catch(error => {
        ElMessage.error("数据加载失败");
        console.error("Error fetching data:", error);
    });
};

// 查找当前用户任务
const findCurrentUserTask = () => {
    const userId = getUserId();

    if (!userId) {
        currentUserTask.value = null;
        return;
    }

    // 在用户列表中查找当前用户
    const currentUser = tableData.value.find(user => user.userId === userId);

    if (!currentUser || !currentUser.projectName || currentUser.workStatus === '空闲') {
        currentUserTask.value = null;
        currentProgress.value = 0;
        return;
    }

    // 在项目列表中匹配任务
    const userProject = projectList.value.find(project =>
        project.projectName === currentUser.projectName
    );

    if (userProject) {
        currentUserTask.value = {
            projectName: currentUser.projectName,
            progress: userProject.taskCompletion
        };
        currentProgress.value = userProject.taskCompletion;
    } else {
        currentUserTask.value = null;
        currentProgress.value = 0;
    }
};

// ECharts图表初始化
const myEcharts = ref(null);
const myE = (myX, myY) => {
    if (!myEcharts.value) return;

    const myChart = echarts.init(myEcharts.value);
    myChart.setOption({
        title: { text: '项目进度' },
        tooltip: {},
        xAxis: { data: myX },
        yAxis: { min: 0, max: 100, type: 'value' },
        series: [{
            name: '完成率',
            type: 'bar',
            data: myY
        }]
    });
};

// 生命周期钩子
onMounted(() => {
    tableList();

    

    // 窗口大小变化时重绘图表
    window.addEventListener('resize', () => {
        if (myEcharts.value) {
            echarts.getInstanceByDom(myEcharts.value)?.resize();
        }
    });
});


</script>
<style lang="less" scoped>
.container {
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    padding: 20px 20px 0px;

    h2 {
        height: 5%;
    }

    .content {
        height: 88%;
        margin-top: 10px;

        .top {
            width: 100%;
            height: 45%;
            display: flex;
            justify-content: space-between;

            .top-left {
                width: 53%;
                height: 100%;
                background-color: #fff;
                border-radius: 8px;
                box-sizing: border-box;
                padding: 15px 20px;
            }

            .top-right {
                width: 45%;
                height: 100%;
                background-color: #fff;
                border-radius: 8px;
                box-sizing: border-box;
                padding: 15px 20px;

                .h2 {
                    height: 25%;
                }

                .pro {
                    display: flex;
                    margin-top: 10px;

                    :deep(.el-progress) {
                        width: 90%;
                    }
                }
            }
        }

        .bottom {
            width: 100%;
            margin-top: 20px;
        }
    }
}
</style>