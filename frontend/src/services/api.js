const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

// PUBLIC TEMPLE APIs

export async function getTemples() {
  const response = await fetch(`${API_BASE_URL}/temples`);

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Failed to fetch temples");
  }

  return data.temples || [];
}

export async function getTempleById(templeId) {
  const response = await fetch(
    `${API_BASE_URL}/temples/${templeId}`
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Failed to fetch temple details");
  }

  return data;
}

// MANDIR REPRESENTATIVE API

export async function updateMyTemple(updates) {
  const token = sessionStorage.getItem("access_token");

  const response = await fetch(`${API_BASE_URL}/mandir/temple`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(updates),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to update temple information"
    );
  }

  return data;
}

// ADMIN REQUEST HELPER

async function adminRequest(endpoint, options = {}) {
  const token = sessionStorage.getItem("admin_access_token");

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || "Admin request failed");
  }

  return data;
}

// ADMIN TEMPLE APIs

export async function getAdminTemples() {
  const data = await adminRequest("/admin/temples");

  return data.temples || [];
}

export async function createTemple(templeData) {
  return adminRequest("/admin/temples", {
    method: "POST",
    body: JSON.stringify(templeData),
  });
}

export async function updateTemple(templeId, templeData) {
  return adminRequest(`/admin/temples/${templeId}`, {
    method: "PATCH",
    body: JSON.stringify(templeData),
  });
}

export async function deleteTemple(templeId) {
  return adminRequest(`/admin/temples/${templeId}`, {
    method: "DELETE",
  });
}

// CERTIFICATE APIs

export async function recordCertificateGeneration({
  name,
  tier,
  certificate_number,
}) {
  const response = await fetch(
    `${API_BASE_URL}/certificates/generate`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        tier,
        certificate_number,
      }),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to record certificate generation"
    );
  }

  return data;
}

// ADMIN CERTIFICATE STATISTICS

export async function getAdminCertificateStats() {
  return adminRequest("/admin/certificates/stats");
}