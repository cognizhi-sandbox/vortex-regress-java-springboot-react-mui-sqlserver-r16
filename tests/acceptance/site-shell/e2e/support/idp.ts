import { createServer, type Server } from "node:http";
import { generateKeyPairSync, randomUUID, sign, type KeyObject } from "node:crypto";
import type { Page } from "@playwright/test";

// A stand-in OpenID Connect provider on loopback (port 9181, the acceptance profile's issuer).
// It serves discovery and keys, redirects /authorize straight back with a code, and answers
// /token with tokens it signs itself, carrying the role in the `roles` claim.
const PORT = 9181;
const ISSUER = `http://localhost:${PORT}`;

function b64url(data: Buffer | string): string {
  return Buffer.from(data).toString("base64url");
}

export class StandInProvider {
  private server: Server | undefined;
  private readonly kid = "site-shell-key";
  private readonly keys = generateKeyPairSync("rsa", { modulusLength: 2048 });
  private readonly codes = new Map<string, { nonce: string; clientId: string }>();

  constructor(private readonly roles: string[]) {}

  private jwt(claims: Record<string, unknown>): string {
    const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT", kid: this.kid }));
    const body = b64url(JSON.stringify(claims));
    const sig = sign("RSA-SHA256", Buffer.from(`${header}.${body}`), this.keys.privateKey);
    return `${header}.${body}.${b64url(sig)}`;
  }

  private jwks(publicKey: KeyObject) {
    return { keys: [{ ...publicKey.export({ format: "jwk" }), kid: this.kid, alg: "RS256", use: "sig" }] };
  }

  async start(): Promise<void> {
    const jwks = this.jwks(this.keys.publicKey);
    this.server = createServer((req, res) => {
      const url = new URL(req.url ?? "/", ISSUER);
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Access-Control-Allow-Headers", "*");
      if (req.method === "OPTIONS") {
        res.writeHead(204).end();
        return;
      }
      const json = (body: unknown) => {
        res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(body));
      };
      if (url.pathname === "/.well-known/openid-configuration") {
        json({
          issuer: ISSUER,
          authorization_endpoint: `${ISSUER}/authorize`,
          token_endpoint: `${ISSUER}/token`,
          jwks_uri: `${ISSUER}/keys`,
          end_session_endpoint: `${ISSUER}/logout`,
          response_types_supported: ["code"],
          subject_types_supported: ["public"],
          id_token_signing_alg_values_supported: ["RS256"],
        });
      } else if (url.pathname === "/keys") {
        json(jwks);
      } else if (url.pathname === "/authorize") {
        const code = randomUUID();
        this.codes.set(code, {
          nonce: url.searchParams.get("nonce") ?? "",
          clientId: url.searchParams.get("client_id") ?? "acceptance",
        });
        const back = new URL(url.searchParams.get("redirect_uri") ?? "/");
        back.searchParams.set("code", code);
        back.searchParams.set("state", url.searchParams.get("state") ?? "");
        res.writeHead(302, { Location: back.toString() }).end();
      } else if (url.pathname === "/token") {
        let raw = "";
        req.on("data", (chunk: Buffer) => (raw += chunk.toString()));
        req.on("end", () => {
          const grant = this.codes.get(new URLSearchParams(raw).get("code") ?? "");
          if (!grant) {
            res.writeHead(400, { "Content-Type": "application/json" }).end('{"error":"invalid_grant"}');
            return;
          }
          const now = Math.floor(Date.now() / 1000);
          const base = { iss: ISSUER, sub: "reader-1", iat: now, exp: now + 3600, name: "Site Shell Tester" };
          json({
            token_type: "Bearer",
            expires_in: 3600,
            scope: "openid profile",
            access_token: this.jwt({ ...base, aud: "acceptance", roles: this.roles }),
            id_token: this.jwt({ ...base, aud: grant.clientId, nonce: grant.nonce, roles: this.roles }),
          });
        });
        return;
      } else {
        res.writeHead(404).end();
      }
    });
    await new Promise<void>((ok) => this.server?.listen(PORT, "127.0.0.1", ok));
  }

  async stop(): Promise<void> {
    await new Promise<void>((ok) => (this.server ? this.server.close(() => ok()) : ok()));
  }
}

/** Signs the page's user in through the stand-in provider and returns to the landing page. */
export async function signIn(page: Page): Promise<void> {
  await page.goto("/");
  await page.getByRole("button", { name: "Sign in" }).first().click();
  await page.getByRole("button", { name: "Sign out" }).waitFor();
}
