import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { auth } from "@/lib/auth";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import notes from "./routes/notes";
import { HTTPException } from "hono/http-exception";

const app = new Hono();

app.use("*", logger()).use(
  "*", // or replace with "*" to enable cors for all routes
  cors({
    origin: ["http://localhost:3000"], // replace with your origin
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["POST", "GET", "OPTIONS", "PUT", "DELETE"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
    credentials: true,
  })
);

app.on(["POST", "GET"], "/api/auth/*", (c) => {
  return auth.handler(c.req.raw);
});

app.get("/", (c) => {
  return c.json({
    message:
      "Welcome to Hono! 🎉 A modern web framework that makes building web applications a breeze. 💨",
  });
});

app.route("/api/notes", notes);

app.notFound((c) => {
  return c.json(
    {
      message: "Not Found",
    },
    404
  );
});

app.onError((error, c) => {
  if (error instanceof HTTPException) {
    return c.json(
      {
        success: false,
        message: error.message,
      },
      error.status
    );
  }
  return c.json(
    {
      success: false,
      message: "Something went wrong",
    },
    500
  );
});

serve(
  {
    fetch: app.fetch,
    port: 4000,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  }
);
