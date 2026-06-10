# 考研圈后端部署指南 (阿里云轻量应用服务器 + 宝塔面板)

本指南专为 **Uni-app 移动端项目** 的后端部署设计，涵盖了从服务器初始化到 HTTPS 安全配置的全过程。

---

## 0. 架构概览

*   **服务器**: 阿里云轻量应用服务器 (CentOS / AlmaLinux)
*   **管理面板**: 宝塔 Linux 面板 (Bt-Panel)
*   **后端**: Flask + Gunicorn (应用服务器)
*   **数据库**: MySQL 5.7/8.0
*   **反向代理**: Nginx (处理 HTTPS 和 静态资源)
*   **客户端**: Uni-app (Android/iOS/H5)

---

## 1. 准备工作

### 1.1 购买与系统选择
*   推荐使用 **CentOS 7.x** 或 **AlmaLinux 8/9** (稳定性高)。
*   如果是新购服务器，建议在阿里云控制台选择“应用镜像” -> “宝塔Linux面板”，可以省去安装步骤。

### 1.2 开放端口 (安全组)
在 **阿里云控制台** -> **服务器运维** -> **防火墙** 中，开放以下端口：
*   `8888` (宝塔面板默认端口)
*   `80` (HTTP)
*   `443` (HTTPS)
*   `5000` (后端测试端口，如果使用 Nginx 反代可不开放，但建议初期调试时开放)
*   `3306` (MySQL，建议仅限 127.0.0.1 访问，如果本地需连接调试则开放)

---

## 2. 宝塔环境搭建

1.  **登录宝塔**: 使用阿里云提供的远程连接或 SSH 获取宝塔登录地址 (`/etc/init.d/bt default`)。
2.  **安装软件套件**: 首次登录宝塔会推荐安装套件，请选择 **LNMP** (推荐) 或 LAMP：
    *   **Nginx**: 1.20+ (必选，用于反向代理和静态文件加速)
    *   **MySQL**: 5.7 或 8.0 (必选)
    *   **PHP**: 可选 (如果不跑 PHP 项目可不装)
    *   **phpMyAdmin**: 推荐 (方便管理数据库)
3.  **安装 Python 环境**:
    *   在“软件商店”搜索并安装 **Python项目管理器** (最新版)。

---

## 3. 代码与配置准备

### 3.1 检查配置 (`config.py`)
确保 `backend/config.py` 使用了环境变量适配 (已为您配置好)，这样无需修改代码即可在服务器运行。

### 3.2 确认依赖 (`requirements.txt`)
确保文件中包含 `gunicorn`, `pymysql`, `python-dotenv` (已为您配置好)。

### 3.3 打包代码
在本地 `backend` 目录下，将所有文件选中压缩为 `backend.zip`。
*   **注意**: 不要包含 `.venv` (虚拟环境) 和 `__pycache__` 文件夹，减小体积。

---

## 4. 部署后端 (Flask + Gunicorn)

### 4.1 上传代码
1.  宝塔面板 -> **文件** -> `/www/wwwroot/`。
2.  新建目录 `kaoyan_backend`。
3.  上传 `backend.zip` 并解压。
4.  确保 `app.py` 在 `/www/wwwroot/kaoyan_backend/app.py`。

### 4.2 创建数据库
1.  宝塔面板 -> **数据库** -> **添加数据库**。
2.  数据库名: `kaoyan_db`
3.  用户名: `kaoyan_db` (建议)
4.  密码: **记下这个密码** (例如 `StrongPwd2026!`)
5.  访问权限: `本地服务器(127.0.0.1)` (安全起见)

### 4.3 配置数据库连接
修改服务器上的 `/www/wwwroot/kaoyan_backend/config.py` (如果使用了 python-dotenv 也可以创建 `.env` 文件，但直接改 config 也可以)：

```python
class Config:
    # ...
    DB_USER = 'kaoyan_db'        # 设置的用户名
    DB_PASSWORD = 'StrongPwd2026!' # 设置的密码
    # ...
```

### 4.4 启动项目
1.  打开 **Python项目管理器**。
2.  **添加项目**:
    *   **项目路径**: `/www/wwwroot/kaoyan_backend`
    *   **启动文件**: `app.py`
    *   **运行端口**: `5000`
    *   **框架**: `Flask`
    *   **启动方式**: `Gunicorn`
    *   **Python版本**: 选择 3.x (如果没有，在版本管理里先安装)
3.  **安装依赖**: 勾选“安装依赖包”或创建后在“模块”页手动安装。
4.  **初始化数据库**:
    *   在项目管理器中点击“终端”或 SSH 进入项目目录。
    *   运行: `source <虚拟环境路径>/bin/activate` (通常在项目目录下的 `venv` 或隐藏目录)
    *   运行: `python init_db.py`
    *   看到 "Database initialized successfully" 即成功。

---

## 5. 配置 Nginx 反向代理与 SSL (App 必备)

Uni-app 移动端应用强烈建议使用 HTTPS，并且通过域名访问 (如 `api.yourdomain.com`) 而非 `IP:5000`。

### 5.1 域名解析
去域名注册商 (阿里云/腾讯云) 将域名解析到服务器公网 IP。

### 5.2 映射域名
1.  在 Python项目管理器 中，点击项目右侧的 **“映射”**。
2.  输入域名 (如 `api.kaoyan.com`)。
3.  宝塔会自动在 **“网站”** 栏目下创建一个同名站点。

### 5.3 配置 SSL (HTTPS)
1.  宝塔面板 -> **网站** -> 点击刚映射的域名 -> **SSL**。
2.  选择 **Let's Encrypt** (免费)，勾选域名，点击“申请”。
3.  申请成功后，开启 **“强制HTTPS”**。

### 5.4 静态资源优化 (关键优化)
Flask 处理静态文件 (图片/头像) 效率较低，建议交给 Nginx 处理。
1.  在网站设置中，点击 **“配置文件”**。
2.  在 `server { ... }` 块中添加以下内容 (在 `location /` 之前或之后)：

```nginx
# 处理用户上传的图片 (头像/帖子图片)
location /static/uploads/ {
    alias /www/wwwroot/kaoyan_backend/static/uploads/;
    expires 30d; # 缓存30天，加速App加载
    access_log off;
}

# 其他静态资源
location /static/ {
    alias /www/wwwroot/kaoyan_backend/static/;
    expires 7d;
}
```
3.  保存并重启 Nginx (软件商店 -> Nginx -> 重启)。

---

## 6. Uni-app 前端对接建议

### 6.1 BaseURL 配置
在 Uni-app 项目的请求封装 (`request.js` 或 `config.js`) 中，将 BaseURL 修改为你的 HTTPS 域名：

```javascript
// 开发环境
// const baseURL = 'http://localhost:5000';

// 生产环境
const baseURL = 'https://api.kaoyan.com'; // 你的域名
```

### 6.2 跨域问题 (CORS)
后端已配置 `CORS(app)` 允许所有来源，因此 H5 端也不会有跨域问题。

### 6.3 图片路径
后端返回的图片路径通常是相对路径 (如 `/static/uploads/xxx.jpg`)。
前端拼接时请确保：`ImageURL = baseURL + response.path`。

---

## 7. 常见问题与维护

### Q0: 宝塔创建数据库报错 (127.0.0.1 异常 / 密码错误)
**现象**: 添加数据库时提示“数据库用户名或密码错误”，且面板上 MySQL 状态显示 `127.0.0.1状态: 异常`。
**原因**: 宝塔面板记录的 root 密码与 MySQL 实际密码不一致 (通常发生在重置过服务器或手动修改过密码后)。
**解决**:
1.  点击宝塔面板左侧 **“数据库”**。
2.  点击上方的 **“root密码”** 按钮。
3.  在弹窗中重新设置一个 root 密码 (不用记，让宝塔知道即可)，点击确定。
4.  如果还是不行：
    *   点击左侧 **“软件商店”** -> **MySQL** -> 右侧 **“设置”**。
    *   选择 **“root密码”**，强制修改一次。
    *   选择 **“服务”** -> **“重启”** MySQL。
5.  再次尝试添加数据库，应该就正常了。

### Q1: 上传图片失败 (Permission Denied)
**原因**: Linux 权限问题。
**解决**:
1.  宝塔面板 -> 文件 -> 进入 `/www/wwwroot/kaoyan_backend/static/`。
2.  右键 `uploads` 文件夹 -> **权限**。
3.  设置为 `755` 或 `777`，所有者选择 `www` (Nginx 用户) 或 `root` (如果 Gunicorn 用 root 跑)。建议 `755` 且所有者为运行 Gunicorn 的用户。

### Q2: 数据库连接断开 (MySQL Server has gone away)
**原因**: 连接闲置超时。
**解决**: 已在 `config.py` 中配置了 `pool_recycle`，通常不会再发生。如果发生，重启 Python 项目即可。

### Q3: 如何查看日志？
**位置**: `/www/wwwroot/kaoyan_backend/logs/`
*   `error.log`: 报错信息 (代码 Bug 看这里)
*   `access.log`: 访问记录

### Q4: 更新代码后怎么办？
1.  上传新的代码文件覆盖旧的。
2.  在 Python项目管理器 中，点击项目右侧的 **“重启”**。

---

## 8. 附录：常用命令

```bash
# 手动进入虚拟环境 (假设在项目根目录)
source .venv/bin/activate  # 或 source venv/bin/activate

# 手动安装依赖
pip install -r requirements.txt

# 实时查看报错日志
tail -f logs/error.log
```
