import axios from "axios";
// --- Axios Helper ---
const api = axios.create({
    baseURL: "http://localhost:8081",
})

// attatch token automatically 
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if(token){
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
})

export default api;