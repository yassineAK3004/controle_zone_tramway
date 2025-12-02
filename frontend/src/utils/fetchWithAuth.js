// utils/fetchWithAuth.js

let isRefreshing = false;
let refreshSubscribers = [];

function onRefreshed(token) {
  refreshSubscribers.forEach((callback) => callback(token));
  refreshSubscribers = [];
}

function addRefreshSubscriber(callback) {
  refreshSubscribers.push(callback);
}

export async function fetchWithAuth(url, options = {}) {
  let access = localStorage.getItem("access");
  let refresh = localStorage.getItem("refresh");

  options.headers = {
    ...(options.headers || {}),
    Authorization: `Bearer ${access}`,
    "Content-Type": "application/json",
  };

  let response = await fetch(url, options);

  if (response.status === 401 && refresh) {
    // Si un refresh est déjà en cours, on attend qu'il se termine
    if (!isRefreshing) {
      isRefreshing = true;

      const refreshRes = await fetch("http://localhost:8000/api/token/refresh/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh }),
      });

      if (refreshRes.ok) {
        const tokens = await refreshRes.json();
        localStorage.setItem("access", tokens.access);
        localStorage.setItem("refresh", tokens.refresh);
        access = tokens.access;
        refresh = tokens.refresh;
        onRefreshed(access);
      } else {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        window.location.href = "/login";
        isRefreshing = false;
        return response; // retourne la réponse 401 initiale
      }

      isRefreshing = false;
    }

    // Attente que le refresh soit fait puis rejouer la requête initiale
    return new Promise((resolve) => {
      addRefreshSubscriber(async (newAccessToken) => {
        options.headers.Authorization = `Bearer ${newAccessToken}`;
        const retryResponse = await fetch(url, options);
        resolve(retryResponse);
      });
    });
  }

  return response;
}
