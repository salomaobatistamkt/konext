const getAppParams = () => {
  return {
    appId: import.meta.env.VITE_BASE44_APP_ID || '',
    appBaseUrl: import.meta.env.VITE_BASE44_APP_BASE_URL || '',
    token: typeof window !== 'undefined' ? localStorage.getItem('base44_access_token') || '' : '',
  };
};

export const appParams = getAppParams();
