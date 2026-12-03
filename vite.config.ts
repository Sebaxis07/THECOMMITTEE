import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { manejarPeticionSalas } from "./src/lib/salasMiddleware";
import { manejarPeticionSocial } from "./src/lib/socialMiddleware";

/**
 * Proxy local en Vite para llamar a Fireworks AI sin CORS y sin exponer
 * FIREWORKS_API_KEY en el bundle del navegador.
 * También acepta header opcional `x-fireworks-key` si el usuario ingresa
 * una clave temporal desde los ajustes de la UI.
 */
function fireworksProxyPlugin(env: Record<string, string>): Plugin {
  return {
    name: "fireworks-and-salas-local-proxy",
    configureServer(server) {
      server.middlewares.use("/api/salas", (req, res) => {
        void manejarPeticionSalas(req, res);
      });

      server.middlewares.use("/api/social", (req, res) => {
        void manejarPeticionSocial(req, res);
      });

      server.middlewares.use("/api/fireworks/chat", async (req, res) => {
        if (req.method !== "POST") {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: "Method Not Allowed" }));
          return;
        }

        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          }
          const rawBody = Buffer.concat(chunks).toString("utf8");

          const headerKey =
            typeof req.headers["x-fireworks-key"] === "string"
              ? req.headers["x-fireworks-key"].trim()
              : "";
          const apiKey = headerKey || env.FIREWORKS_API_KEY?.trim() || "";

          if (!apiKey) {
            res.statusCode = 400;
            res.setHeader("Content-Type", "application/json; charset=utf-8");
            res.end(
              JSON.stringify({
                error:
                  "Falta FIREWORKS_API_KEY. Agrégala en defensa-3d/.env o pégala en Ajustes de la pantalla de inicio."
              })
            );
            return;
          }

          const upstream = await fetch(
            "https://api.fireworks.ai/inference/v1/chat/completions",
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${apiKey}`,
                "Content-Type": "application/json",
                Accept: "application/json"
              },
              body: rawBody
            }
          );

          const text = await upstream.text();
          res.statusCode = upstream.status;
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(text);
        } catch (err) {
          res.statusCode = 502;
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(
            JSON.stringify({
              error: `Error conectando con Fireworks AI: ${err instanceof Error ? err.message : String(err)}`
            })
          );
        }
      });
    }
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), fireworksProxyPlugin(env)],
    server: {
      host: true,
      allowedHosts: true,
      port: 5179,
      strictPort: true
    }
  };
});
