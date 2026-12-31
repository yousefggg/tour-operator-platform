let rotating: Promise<boolean> | undefined;

async function renew(refresh: string) {
  const response = await fetch('/api/v1/auth/refresh', {
    method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({refresh})
  });
  if (localStorage.getItem('refresh') !== refresh) return false;
  if (!response.ok) {
    if (response.status === 401) {
      ['refresh','token','user_role','user_login','user_email'].forEach(k => localStorage.removeItem(k));
      window.location.replace('/');
    }
    return false;
  }
  const session = await response.json();
  localStorage.setItem('token',session.token);
  localStorage.setItem('refresh',session.refresh);
  window.dispatchEvent(new Event('session-renewed'));
  return true;
}

export async function apiFetch(url: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  const token = localStorage.getItem('token');
  const publicForm = /\/auth\/(login|register)$/.test(url);
  if (token && !publicForm) headers.set('Authorization','Bearer '+token);
  const result = await fetch(url,{...init,headers});
  const refresh = localStorage.getItem('refresh');
  if (result.status !== 401 || publicForm || !refresh || !token) return result;
  if (token === localStorage.getItem('token')) {
    rotating ??= renew(refresh).finally(()=>{rotating=undefined;});
    if (!await rotating) return result;
  }
  headers.set('Authorization','Bearer '+localStorage.getItem('token'));
  return fetch(url,{...init,headers});
}
