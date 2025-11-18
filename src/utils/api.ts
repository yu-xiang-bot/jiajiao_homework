// API 基础配置
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// API 请求配置
export const apiConfig = {
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
};

// 获取认证 token
const getToken = (): string | null => {
  return localStorage.getItem('token');
};

// 设置认证 token
export const setToken = (token: string): void => {
  localStorage.setItem('token', token);
};

// 清除认证 token
export const clearToken = (): void => {
  localStorage.removeItem('token');
};

// API 请求封装
export const apiRequest = async (
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> => {
  const token = getToken();
  const url = `${apiConfig.baseURL}${endpoint}`;
  
  const config: RequestInit = {
    ...apiConfig,
    ...options,
    headers: {
      ...apiConfig.headers,
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);
    
    // 如果返回 401，说明 token 过期，清除本地存储
    if (response.status === 401) {
      clearToken();
      window.location.href = '/login';
      throw new Error('登录已过期，请重新登录');
    }

    // 处理 HTTP 错误状态
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    return response;
  } catch (error) {
    console.error('API 请求失败:', error);
    throw error;
  }
};

// GET 请求
export const get = <T = any>(endpoint: string, params?: Record<string, any>): Promise<T> => {
  const url = new URL(`${apiConfig.baseURL}${endpoint}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value));
      }
    });
  }
  
  return fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(getToken() && { Authorization: `Bearer ${getToken()}` }),
    },
  }).then(res => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  });
};

// POST 请求
export const post = <T = any>(endpoint: string, data?: any): Promise<T> => {
  return fetch(`${apiConfig.baseURL}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(getToken() && { Authorization: `Bearer ${getToken()}` }),
    },
    body: data ? JSON.stringify(data) : undefined,
  }).then(res => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  });
};

// PUT 请求
export const put = <T = any>(endpoint: string, data?: any): Promise<T> => {
  return fetch(`${apiConfig.baseURL}${endpoint}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...(getToken() && { Authorization: `Bearer ${getToken()}` }),
    },
    body: data ? JSON.stringify(data) : undefined,
  }).then(res => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  });
};

// DELETE 请求
export const del = <T = any>(endpoint: string): Promise<T> => {
  return fetch(`${apiConfig.baseURL}${endpoint}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      ...(getToken() && { Authorization: `Bearer ${getToken()}` }),
    },
  }).then(res => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  });
};