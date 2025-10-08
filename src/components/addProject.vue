<template>
    <div class="addP">
        <el-form ref="myForm" :rules="rules" :model="formData" label-width="100px">
            <el-form-item label="项目名称:" prop="projectName">
                <el-input v-model="formData.projectName" placeholder="请输入项目名称" style="width: 300px;"></el-input>
            </el-form-item>

            <el-form-item label="负责人:">
                <el-select v-model="formData.managerId" placeholder="请选择负责人" size="large" style="width: 300px">
                    <template v-for="item, index in userList" :key="index">
                        <el-option :value="item.userId" :label="item.userName" />
                    </template>
                </el-select>
            </el-form-item>

            <el-form-item label="项目工期(天):" prop="timeLimit">
                <el-input-number v-model="formData.timeLimit" :min="1" :max="100" />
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
                <el-button plain @click="back">取消</el-button>
                <el-button plain type="primary" @click="sure(myForm)">确定</el-button>
            </el-form-item>
        </el-form>
    </div>
</template>

<script setup>
import baseUrl from '@/util/config';
import { ElMessage } from 'element-plus';
import { getCurrentInstance, reactive, ref, defineEmits, onMounted, watch } from 'vue';
let axios = getCurrentInstance();
let emits = defineEmits(["che"]);

let myForm = ref()
let formData = reactive({
    projectName: "",
    managerId: "",
    timeLimit: "",
    startTime: "",
    endTime: ""
})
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

let timeLimit = (rule, value, callback) => {
    if (value < 1 || value > 100) {
        callback(new Error('项目工期范围是1~100天'));
        // ElMessage.error('项目工期范围是1~100天');
    } else if (!Number.isInteger(value)) {
        callback(new Error('工期必须是整数'));
    } else {
        callback();
    }
}

let rules = reactive({
    projectName: [{ validator: projectName, trigger: 'blur' }],
    timeLimit: [{ validator: timeLimit, trigger: 'change' }],
})

//负责人
let userList = ref([])
let userListOfManager = () => {
    axios.proxy.$http.post(baseUrl.url + "user/userListOfManager", {}).then(res => {
        if (res.data.code == 200) {
            userList.value = res.data.data;
        } else {
            ElMessage.error("负责人列表不存在")
        }
    })
}

//点击取消
let flagTrue = true
let back = () => {
    emits("che")
}

//确认添加项目
let sure = (formEl) => {
    formEl.validate((valid) => {
        if (valid) {
            // 调接口
            let data = {
                managerId: Number(formData.managerId),
                projectName: formData.projectName,
                timeLimit: Number(formData.timeLimit),
                startTime: formData.startTime,
                endTime: formData.endTime
            }
            axios.proxy.$http.post(baseUrl.url + "project/addProject", data).then(res => {
                if (res.data.code == 200) {
                    // 提示
                    ElMessage.success("添加项目成功");
                    emits("che")
                    
                    
                } else {
                    ElMessage.error(res.data.msg)
                }
            })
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

onMounted(() => {
    userListOfManager()
})
</script>

<style lang="less" scoped>
.addP {
    width: 100%;
    height: 100%;
    display: flex;
}
</style>