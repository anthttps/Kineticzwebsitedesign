import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

const BASE_PATH = "/make-server-e660c849";

// Health check endpoint
app.get(`${BASE_PATH}/health`, (c) => {
  return c.json({ status: "ok" });
});

/**
 * Generic KV Store endpoints
 */

// Get data by key
app.get(`${BASE_PATH}/kv/:key`, async (c) => {
  try {
    const key = c.req.param("key");
    const value = await kv.get(key);
    return c.json({ data: value || null });
  } catch (error: any) {
    console.error(`Error getting key ${c.req.param("key")}:`, error);
    return c.json({ error: error.message }, 500);
  }
});

// Set data by key
app.post(`${BASE_PATH}/kv/:key`, async (c) => {
  try {
    const key = c.req.param("key");
    const { value } = await c.req.json();
    await kv.set(key, value);
    return c.json({ success: true });
  } catch (error: any) {
    console.error(`Error setting key ${c.req.param("key")}:`, error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete data by key
app.delete(`${BASE_PATH}/kv/:key`, async (c) => {
  try {
    const key = c.req.param("key");
    await kv.del(key);
    return c.json({ success: true });
  } catch (error: any) {
    console.error(`Error deleting key ${c.req.param("key")}:`, error);
    return c.json({ error: error.message }, 500);
  }
});

// Get data by prefix
app.get(`${BASE_PATH}/kv/prefix/:prefix`, async (c) => {
  try {
    const prefix = c.req.param("prefix");
    const values = await kv.getByPrefix(prefix);
    return c.json({ data: values });
  } catch (error: any) {
    console.error(`Error getting prefix ${c.req.param("prefix")}:`, error);
    return c.json({ error: error.message }, 500);
  }
});

Deno.serve(app.fetch);
