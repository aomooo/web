<template>
    <div class="welcome-container">
        <!-- 顶部欢迎栏 -->
        <el-card class="welcome-header" :style="cardColor">
            <div class="header-content">
                <div>
                    <h1 class="welcome-title">欢迎回来，{{ userName }}！</h1>
                    <p class="welcome-subtitle">今天是{{ currentDate }}，{{ personalizedGreeting }}</p>
                </div>
                <el-avatar :size="60" :src="detailUser.avatar || defaultAvatar" />
            </div>
        </el-card>

        <div class="info-cards">
            <!-- 待办事项卡片 -->
            <el-card class="info-card" shadow="hover">
                <div class="card-header">
                    <el-icon class="card-icon">
                        <Bell />
                    </el-icon>
                    <h3>待办事项</h3>
                </div>
                <ul class="task-list">
                    <li v-for="(task, index) in pendingTasks" :key="index" class="task-item">
                        <el-icon>
                            <CircleCheck />
                        </el-icon>
                        {{ task }}
                    </li>
                </ul>
            </el-card>

            <!-- 课程信息卡片 -->
            <el-card class="info-card" shadow="hover">
                <div class="card-header">
                    <el-icon class="card-icon">
                        <Calendar />
                    </el-icon>
                    <h3>今日行程</h3>
                </div>
                <div v-if="todayCourses.length > 0">
                    <div v-for="course in todayCourses" :key="course.id" class="course-item">
                        <strong>{{ course.name }}</strong>
                        <div>{{ course.time }} @ {{ course.location }}</div>
                    </div>
                </div>
                <div v-else class="empty-tip">今日没有行程安排</div>
            </el-card>

            <!-- 通知公告卡片 -->
            <el-card class="info-card" shadow="hover">
                <div class="card-header">
                    <el-icon class="card-icon">
                        <Message />
                    </el-icon>
                    <h3>最新通知</h3>
                </div>
                <el-timeline>
                    <el-timeline-item v-for="notice in recentNotices" :key="notice.id" :timestamp="notice.time">
                        {{ notice.title }}
                    </el-timeline-item>
                </el-timeline>
            </el-card>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { Message, User, Notebook, Trophy, Document } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user';
import { getDetail } from '@/api/system/sys-user-api';
import { reqCommonFeedback } from '@/api/ApiFeedback';

const userStore = useUserStore();
const detailUser = ref({});
const defaultAvatar = ref('https://example.com/avatar.jpg');

// 日期显示
const currentDate = ref('')
const updateDate = () => {
    const now = new Date()
    const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }
    currentDate.value = now.toLocaleDateString('zh-CN', options)
}

// 获取用户角色
const userRole = computed(() => {
    return detailUser.value.roleList?.[0]?.roleName?.toLowerCase() || 'student';
});

// 根据用户名返回个性化问候语
const personalizedGreeting = computed(() => {
    const username = detailUser.value.username;

    // 使用简单的if-else判断用户名
    if (username === 'teacher') {
        return '亲爱的老师，今天有3节课要上，请做好准备！';
    } else if (username === 'student') {
        return '亲爱的同学，今天有数学作业要提交哦！';
    } else if (username === 'admin') {
        return '亲爱的管理员，系统运行一切正常！';
    } else {
        // 默认问候语
        switch (userRole.value) {
            case 'admin': return '系统运行正常，祝您工作顺利！';
            case 'teacher': return '您今天有2节课程需要教学';
            default: return '今日有3项学习任务待完成';
        }
    }
});

// 初始化用户详情
const initUserDetail = () => {
    reqCommonFeedback(getDetail(), (data) => {
        detailUser.value = data;

        if (data?.roleList?.length > 0) {
            let roleNames = "";
            data.roleList.forEach((item, index) => {
                roleNames += item.roleName;
                if (index !== data.roleList.length - 1) {
                    roleNames += ",";
                }
            });
            detailUser.value.roleName = roleNames;
        }

        userStore.updateUserInfo(detailUser.value);
    });
}

//颜色
const cardColor = computed(() => {
    const username = detailUser.value.username;
    if (username === 'teacher') {
        return { background: 'linear-gradient(135deg, #00b09b 0%, #96c93d 100%)', color: 'white' };
    } else if (username === 'admin') {
        return { background: 'linear-gradient(135deg, #6a11cb 0%, #2575fc 100%)', color: 'white' };
    } else {
        return { background: 'linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%)', color: '#333' };
    }
});

//通知
const recentNotices = computed(() => {
    const username = detailUser.value.username;
    if (username === 'teacher') {
        return [
            { id: 1, title: '今日教学会议：下午3点302教室', time: '今天 09:00' },
            { id: 2, title: '学生作业提交率统计已更新', time: '昨天 16:30' },
            { id: 2, title: '办公楼设备维修通知', time: '昨天 18:40' },
        ];
    } else if (username === 'admin') {
        return [
            { id: 1, title: '系统维护通知：今晚23点至凌晨1点', time: '今天 10:15' },
            { id: 2, title: '新用户注册审核待处理（5条）', time: '昨天 14:00' },
            { id: 2, title: '办公楼设备维修通知', time: '昨天 18:40' },
        ];
    } else {
        return [
            { id: 1, title: '数学作业截止提交：今晚23:59前', time: '今天 08:30' },
            { id: 2, title: '图书馆暑期开放时间调整', time: '昨天 12:00' },
            { id: 2, title: '办公楼设备维修通知', time: '昨天 18:40' },
        ];
    }
});

// 待办事项（根据用户角色动态生成）
const pendingTasks = computed(() => {
    const username = detailUser.value.username;
    if (username === 'admin') {
        return [
            '审核新用户注册申请（紧急）',
            '检查服务器状态',
            '处理系统告警'
        ];
    } else if (username === 'teacher') {
        return [
            '批改作业（截止今晚23:59）',
            '准备明日课件',
            '参加教研会议（14:00）'
        ];
    } else {
        // 学生默认任务
        return [
            '完成数学作业（P.45-48）',
            '预习物理第三章',
            '提交社团活动申请表'
        ];
    }
});

//课程
const todayCourses = computed(() => {
    const role = userRole.value;
    if (role === 'teacher') {
        return [
            { id: 1, name: '高等数学', time: '08:00-09:40', location: '教学楼A203' },
            { id: 2, name: '线性代数', time: '14:00-15:40', location: '实验楼B101' }
        ];
    } else if (role === 'student') {
        return [
            { id: 1, name: '高等数学', time: '08:00-09:40', location: '教学楼A203' },
            { id: 2, name: '大学英语', time: '10:00-11:40', location: '外语楼305' }
        ];
    } else {
        return []; // 管理员无课程
    }
});
// 初始化
onMounted(() => {
    updateDate();
    initUserDetail();
});
</script>

<style scoped>
/* 角色特定欢迎区样式 */
.welcome-header.admin {
    background: linear-gradient(135deg, #6a11cb 0%, #2575fc 100%);
}

.welcome-header.teacher {
    background: linear-gradient(135deg, #00b09b 0%, #96c93d 100%);
}

.welcome-header.student {
    background: linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%);
}

.welcome-container {
    max-width: 1200px;
    margin: 20px auto;
    padding: 20px;
}

.welcome-header {
    margin-bottom: 30px;
    color: #409EFF;
}

.header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.welcome-title {
    margin: 0;
    font-size: 28px;
}

.welcome-subtitle {
    margin: 8px 0 0;
    opacity: 0.9;
}

.info-cards {
    display: flex;
    justify-content: center;
    margin-bottom: 30px;
}

.single-card {
    width: 100%;
    max-width: 800px;
    border-radius: 10px;
}

.card-header {
    display: flex;
    align-items: center;
    margin-bottom: 15px;
}

.card-icon {
    margin-right: 10px;
    font-size: 20px;
    color: #409EFF;
}

.view-more {
    margin-top: 20px;
    text-align: center;
}

.quick-access {
    text-align: center;
    padding: 20px;
    background-color: #f9f9f9;
    border-radius: 10px;
}

.section-title {
    margin-bottom: 20px;
    color: #606266;
}

.access-buttons {
    display: flex;
    justify-content: center;
    gap: 40px;
    margin-bottom: 15px;
}

.access-labels {
    display: flex;
    justify-content: center;
    gap: 40px;
    color: #606266;
    font-size: 14px;
}

.access-labels span {
    display: inline-block;
    width: 60px;
    text-align: center;
}

.el-button {
    width: 60px;
    height: 60px;
    font-size: 24px;
}

.info-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 20px;
    margin-bottom: 30px;
}

.info-card {
    border-radius: 10px;
    transition: transform 0.3s;
}

.info-card:hover {
    transform: translateY(-5px);
}

.card-header {
    display: flex;
    align-items: center;
    margin-bottom: 15px;
}

.card-icon {
    margin-right: 10px;
    font-size: 20px;
    color: #409EFF;
}

.task-list {
    padding-left: 20px;
}

.task-item {
    margin-bottom: 12px;
    display: flex;
    align-items: center;
}

.task-item i {
    color: #67C23A;
    margin-right: 8px;
}

.course-item {
    padding: 10px 0;
    border-bottom: 1px dashed #eee;
}

.course-item:last-child {
    border-bottom: none;
}

.empty-tip {
    color: #909399;
    font-style: italic;
    text-align: center;
    padding: 20px 0;
}
</style>