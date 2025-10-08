<template>
    <el-row class="container">
        <el-col :span="4" class="left">
            <div class="top">
                <img src="../assets//image/logo-hebeibaoer.png" alt="">
            </div>
            <div class="bottom">
                <router-link to="/home"><el-icon><HomeFilled /></el-icon>首页</router-link>
                <router-link to="/proIndex"><el-icon><Platform /></el-icon>项目管理</router-link>
            </div>
        </el-col>
        <el-col class="right" :span="20">
            <RouterView/>
        </el-col>
    </el-row>
</template>

<script setup>
    import { RouterLink,RouterView } from 'vue-router';
</script>

<style lang="less" scoped>
    .container{
        width:100%;
        height: 100vh;
        .left{
            height: 100%;
            background: #f8fafc;
            display: flex;
            flex-direction: column;
            align-items: center;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1); 
            z-index: 10;
            transition: all 0.3s ease;
            
            .top{
                width: 100%;
                height: 12%;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 0 15px;
                border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                
                img{
                    max-width: 80%;
                    height: auto;
                    object-fit: contain;
                }
            }
            
            .bottom{
                width: 100%;
                height: 75%;
                display: flex;
                flex-direction: column;
                align-items: center;
                padding-top: 20px;
                
                a{
                    display: flex;
                    align-items: center;
                    width: 85%;
                    height: 50px;
                    padding: 0 20px;
                    text-align: left;
                    font-size: 16px;
                    font-weight: 600;
                    color: #2d45a4;
                    text-decoration: none;
                    margin: 8px 0;
                    border-radius: 8px;
                    transition: all 0.3s ease;
                    
                    /* 悬停效果 */
                    &:hover { 
                        color: #7282b7;
                    }
                    
                    &.router-link-active{
                        color: #fff;
                        background: linear-gradient(135deg, #6366f1, #4f46e5); 
                        box-shadow: 0 4px 10px rgba(79, 70, 229, 0.3);
                    }
                    
                    :deep(.el-icon){
                        margin-right: 15px;
                        font-size: 20px;
                    }
                }
            }
        }
        
        .right{
            height: 100%;
            background-color: #f5f7fa; 
        }
    }
</style>