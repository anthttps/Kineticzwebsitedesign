import { projectId, publicAnonKey } from '/utils/supabase/info';

const BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-e660c849`;

export async function kvGet(key: string) {
  try {
    const response = await fetch(`${BASE_URL}/kv/${encodeURIComponent(key)}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${publicAnonKey}`
      }
    });
    if (!response.ok) throw new Error('Network response was not ok');
    const result = await response.json();
    return result.data;
  } catch (error) {
    console.error(`Error in kvGet for key ${key}:`, error);
    return null;
  }
}

export async function kvSet(key: string, value: any) {
  try {
    const response = await fetch(`${BASE_URL}/kv/${encodeURIComponent(key)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${publicAnonKey}`
      },
      body: JSON.stringify({ value })
    });
    if (!response.ok) throw new Error('Network response was not ok');
    const result = await response.json();
    return result.success;
  } catch (error) {
    console.error(`Error in kvSet for key ${key}:`, error);
    return false;
  }
}

export async function kvDel(key: string) {
  try {
    const response = await fetch(`${BASE_URL}/kv/${encodeURIComponent(key)}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${publicAnonKey}`
      }
    });
    if (!response.ok) throw new Error('Network response was not ok');
    const result = await response.json();
    return result.success;
  } catch (error) {
    console.error(`Error in kvDel for key ${key}:`, error);
    return false;
  }
}

export async function kvGetByPrefix(prefix: string) {
  try {
    const response = await fetch(`${BASE_URL}/kv/prefix/${encodeURIComponent(prefix)}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${publicAnonKey}`
      }
    });
    if (!response.ok) throw new Error('Network response was not ok');
    const result = await response.json();
    return result.data;
  } catch (error) {
    console.error(`Error in kvGetByPrefix for prefix ${prefix}:`, error);
    return [];
  }
}
