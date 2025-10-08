<template>
    <el-row class="container">
        <div class="content">
            <div class="header">
                <img src="../assets/image/logo.png" alt="">
            </div>
            <div class="bottom">
                <el-form ref="myForm" :model="ruleForm" :rules="rules" class="forms">
                    <el-form-item label="用户名:" prop="userName">
                        <el-input v-model="ruleForm.userName"></el-input>
                    </el-form-item>
                    <el-form-item label="密&nbsp;&nbsp;&nbsp;&nbsp;码:" prop="pwd">
                        <el-input v-model="ruleForm.pwd"></el-input>
                    </el-form-item>
                    <el-form-item>
                        <el-button type="primary" class="btn" @click="go(myForm)">登录</el-button>
                    </el-form-item>
                </el-form>
            </div>
        </div>
    </el-row>
</template>

<script setup>
import { reactive, ref, getCurrentInstance } from "vue"
import { useRouter } from "vue-router";
import baseUrl from "@/util/config";
import { ElMessage } from "element-plus";
let axios = getCurrentInstance()
let router = useRouter()
let myForm = ref();
let ruleForm = reactive({
    userName: "",
    pwd: ""
})
// 自定义验证
let userName = (rule, value, callback) => {
    let reg = /[a-zA-Z0-9]{3,}/gi;
    if (value === '') {
        callback(new Error('请输入用户名'))
    } else if (!reg.test(value)) {
        callback(new Error('用户名由数字字母组成,长度最少是3位'))
    }
    else {
        callback()
    }
}
let pwd = (rule, value, callback) => {
    let reg = /[a-zA-Z0-9]{2,}/gi;
    if (value === '') {
        callback(new Error('请输入密码'))
    } else if (!reg.test(value)) {
        callback(new Error('密码由数字字母组成,长度最少是2位'))
    }
    else {
        callback()
    }
}
let rules = reactive({
    userName: [{ validator: userName, trigger: 'blur' }],
    pwd: [{ validator: pwd, trigger: 'blur' }]
})
// 点击登录，验证，页面跳转
let go = (myForm) => {
    myForm.validate((valid) => {
        if (valid) {
            // 调接口
            let data = {
                account: ruleForm.userName,
                pwd: ruleForm.pwd
            }
            axios.proxy.$http.post(baseUrl.url + "user/userLogin", data).then(res => {
                if (res.data.code == 200) {
                    sessionStorage.setItem("userName", res.data.data.userName);
                    sessionStorage.setItem("userId", res.data.data.userId);
                    sessionStorage.setItem("account", res.data.data.account);
                    // 提示
                    ElMessage.success("登录成功");
                    // 页面跳转
                    setTimeout(function () {
                        router.push({
                            path: "/"
                        })
                    }, 1000)
                } else {
                    ElMessage.error(res.data.msg)
                }

            })

        }
    })
}
</script>

<style lang="less" scoped>
.container {
    width: 100%;
    height: 100%;
    background: #cfd7e8;
    display: flex;
    justify-content: center;
    align-items: center;

    .content {
        width: 480px;
        height: 350px;
        background: rgba(255, 255, 255, 0.3); /* 半透明背景 */
        border-radius: 20px;
        box-shadow: 0 8px 32px #ccc; 
        border: 1px solid rgba(255, 255, 255, 0.25);
        padding: 40px 30px;
        position: relative;
        display: flex;
        flex-direction: column;//垂直排列元素
        align-items: center;//logo居中

        .header {
            width: 45%;
            margin-bottom: 30px;
            filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.22)); /* Logo阴影增强可见性 */
            
            img {
                width: 100%;
                height: auto;
                object-fit: contain;
            }
        }

        .bottom {
            width: 100%;

            .forms {
                width: 100%;
                display: flex;
                flex-direction: column;
                align-items: center;

                .el-form-item {
                    width: 100%;
                    margin-bottom: 28px;

                    :deep(label) {
                        font-size: 18px;
                        font-weight: 600;
                        color: navy;//字体
                        letter-spacing: 0.5px;
                    }

                    :deep(.el-input) {
                        width: 100%;
                        height: 52px;
                        
                        .el-input__wrapper {
                            border-radius: 12px;
                        }
                    }

                    .btn {
                        width: 100%;
                        height: 52px;
                        font-size: 18px;
                        font-weight: 600;
                        background: linear-gradient(135deg, #8a8cef, #4f46e5); /* 渐变按钮 */
                        color: white;
                        border: none;
                        border-radius: 12px;
                        margin-top: 10px;
                        transition: all 0.3s ease;//缓慢hover
                        
                        &:hover {
                            transform: translateY(-2px);
                            box-shadow: 0 8px 15px rgba(79, 70, 229, 0.3);
                        }
                        
                        &:active {
                            transform: translateY(1px);
                        }
                    }
                }
            }
        }
    }
}


</style>