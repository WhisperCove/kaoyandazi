// 电脑的局域网IP地址 (请在cmd中运行 ipconfig 查看 IPv4 地址，并替换下方的IP)
// 注意：手机和电脑必须在同一个WiFi下，且电脑防火墙需允许5000端口访问
// const IP = 'localhost'; // 浏览器/模拟器使用
const IP = '10.89.178.65'; // 真机调试使用 (请修改为您当前的电脑IP)
// const IP = '47.105.124.110';  //云服务器地址 (不要带端口号)
export const API_BASE_URL = `http://${IP}:5000/api`;
export const SERVER_BASE_URL = `http://${IP}:5000`;

