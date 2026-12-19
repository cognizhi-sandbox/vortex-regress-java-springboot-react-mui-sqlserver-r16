import { createPrivateKey, createPublicKey, createSign, randomUUID } from "node:crypto";
import { createServer } from "node:http";

// A stand-in OpenID Connect provider on 9181 (what application-acceptance.properties points the
// backend at). The key is fixed and only for tests, and the browser sign-in is stateless (the
// authorization code carries the identity), so whichever worker owns the port serves every spec.
const PRIVATE_JWK = {
  kty: "RSA",
  n: "mmL8b6x41zux1azD3BxgXSdh29d_DmLtblmaNPAFSyM_ZTJvPzStZ-8oX9OWqcCDzBuYq6rZg4v8Nrn7RNQMFyUblaGQR_V2wKoSBjaB46VuzpvX1P2OyN0_P4E4d60v6h0wqa6juP3i22qP_WWuNsxWPItaI3zFKzA6OmjGaFHDyW7DgBaq8q4pImsdIFIoSaVrOs-aZrqms_fclwNu9Cj64AqD0AHGbY6xiNUeX6-9cZFyWGUyPCq7cYLT5596x9ZmBY2YGVdyAKYang4vS0W0k96P3fEjCOwyZg4Irc5K-_iBGxoAbXjhAtU-Mysfg6MTPYgmJJdN5ES86kjLvw",
  e: "AQAB",
  d: "AaUjtXjsAgxzylLAn4bPNrmQXwxTy-5ymJDB25CMgzlz7SXKw6ynBbV_A6O4i5nZOFfkROgEJf-xh0_CBVYRGZSz-jXc2LdyitOvxNCDNSQdIychTKFgX8mOaU8nhTbw4hi_h6oBups8oJk-bDUk1Gv8UJbXi2CX-pbVTVayeTK-7LwyzAqTNsTSKjOViPWBgo96LOJHFfD4ucf5RDFSquu4ZhQDO11jqgzgEPd-i8WpYu9lUjKxc6TRsge-OflMy8nwR5cVW6Xc3kkYcGFXX3Ok0SUbFuafAwa31zkI8Y7aivCEf9VEoGBgkHBEdHMe-UkrqPM-ZjremfesHP-dmQ",
  p: "2Vbs9qW6Z56jJL_T27qJgfjDE-pKkZdU_jA-1sqRyOLys8xKAh9y6f73eNiMqm46qyHdZQW9EID0WpMUa3j8_OTCnQoGcml4ZYEiw2ICp5SyFSUaPq1-junGSclUtByNAX_z-osfEYk3SWcsA8UTu1-WdswQ6tUxmoOydyFo1w0",
  q: "tdlZxPHOyfvtWQ76kzEaOga3TYdXd3BuFvKqGOwe-TFzn_zAJgbYSj85svE1M9Ch-z3xTOQvxnMjzW8Si3viHizby1rUZNamCeCsAr7AtvTj7dZqyLG26wKH9VebVNa8i6sKeXsrhVKY--BGSe4vjYnJDoeeVBB9d-18ICWZOvs",
  dp: "Sw-UY1K1YBgPrB98IcT4vKSXawddnY6wUeGDslbfpouK2sHRRY5q95mRCnFvk2TiajwV5E_pDgwbWDS3tq5gYU74T5goxdbbN-MziFsPI6VdI6RevgrZTK48Rzt7P4EkycHRF1R49Gt5ZqZ1MxAbUnke1ASCSzg6G20kc7RcKvk",
  dq: "WGxOfThDH-3zFDn3V7kpkouPeBBWVIqDzX7DfQjbarpECchBunvbkga6TKuC_iX1jZAqFARkwq9b-lmG__IGGjwfx_rrifjhla38lf0hAhWD-zMmi132nsGFUKP_sLoVxiguGLHukI6AOwFrzCkYUE9uRzVkpGW8TKNaltsRbh8",
  qi: "sl1i58m-jsxgCfL0fV3hRPqP3wWm5FgJKvTT6PGHbel2N7dyx_MGfVa4y5V4_o268q3Dcn4m1jTsmJzu3SOrBIojCE4v0exrHlUnvec7iq5uZKlPwtjWrCfY1ueGW7_86BX85chgZOM8rz1dVlI759pMhd2EB_Lu7Lwop6FaJwA",
};

export const ISSUER = "http://localhost:9181";
const AUDIENCE = "acceptance";
const KID = "acceptance-key";
const privateKey = createPrivateKey({ key: PRIVATE_JWK, format: "jwk" });
const publicJwk = {
  ...createPublicKey(privateKey).export({ format: "jwk" }),
  kid: KID,
  use: "sig",
  alg: "RS256",
};

const b64 = (v: object | Buffer) =>
  (Buffer.isBuffer(v) ? v : Buffer.from(JSON.stringify(v))).toString("base64url");

/** A signed token for `sub` holding these roles. */
export function token(sub: string, roles: string[], extra: Record<string, unknown> = {}): string {
  const now = Math.floor(Date.now() / 1000);
  const head = b64({ alg: "RS256", typ: "JWT", kid: KID });
  const body = b64({
    iss: ISSUER,
    aud: AUDIENCE,
    sub,
    name: sub,
    roles,
    iat: now,
    exp: now + 3600,
    ...extra,
  });
  const sig = createSign("RSA-SHA256").update(`${head}.${body}`).sign(privateKey);
  return `${head}.${body}.${b64(sig)}`;
}

export const uniqueUser = (prefix: string) => `${prefix}-${randomUUID().slice(0, 8)}`;
export const bearer = (sub: string, ...roles: string[]) => ({
  Authorization: `Bearer ${token(sub, roles)}`,
});

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

/** Browser sign-in: the identity is the cookie `idp_as=<Role>|<sub>` that the spec sets. */
export function identityCookie(role: string, sub: string) {
  return { name: "idp_as", value: `${role}|${sub}`, url: ISSUER };
}

async function isUp(): Promise<boolean> {
  try {
    return (await fetch(`${ISSUER}/.well-known/openid-configuration`)).ok;
  } catch {
    return false;
  }
}

/** Start the stand-in unless one is already answering on 9181. It is left running. */
export async function ensureIdp(): Promise<void> {
  if (await isUp()) return;
  const server = createServer((req, res) => {
    const url = new URL(req.url ?? "/", ISSUER);
    const json = (status: number, body: unknown) => {
      res.writeHead(status, { "Content-Type": "application/json", ...CORS });
      res.end(JSON.stringify(body));
    };
    if (req.method === "OPTIONS") {
      res.writeHead(204, CORS);
      res.end();
    } else if (url.pathname === "/.well-known/openid-configuration") {
      json(200, {
        issuer: ISSUER,
        jwks_uri: `${ISSUER}/jwks`,
        authorization_endpoint: `${ISSUER}/authorize`,
        token_endpoint: `${ISSUER}/token`,
        response_types_supported: ["code"],
        subject_types_supported: ["public"],
        id_token_signing_alg_values_supported: ["RS256"],
        code_challenge_methods_supported: ["S256"],
      });
    } else if (url.pathname === "/jwks") {
      json(200, { keys: [publicJwk] });
    } else if (url.pathname === "/authorize") {
      const cookie = /idp_as=([^;]+)/.exec(req.headers.cookie ?? "")?.[1] ?? "Reader|nobody";
      const [role, sub] = decodeURIComponent(cookie).split("|");
      const code = b64({ role, sub, nonce: url.searchParams.get("nonce") });
      const back = new URL(url.searchParams.get("redirect_uri") ?? "/");
      back.searchParams.set("code", code);
      back.searchParams.set("state", url.searchParams.get("state") ?? "");
      res.writeHead(302, { Location: back.toString() });
      res.end();
    } else if (url.pathname === "/token") {
      let raw = "";
      req.on("data", (c) => (raw += c));
      req.on("end", () => {
        const code = new URLSearchParams(raw).get("code") ?? "";
        const { role, sub, nonce } = JSON.parse(Buffer.from(code, "base64url").toString());
        json(200, {
          access_token: token(sub, [role]),
          id_token: token(sub, [role], { aud: "acceptance", nonce }),
          token_type: "Bearer",
          expires_in: 3600,
          scope: "openid profile",
        });
      });
    } else {
      json(404, {});
    }
  });
  await new Promise<void>((resolve) => {
    server.once("error", () => resolve()); // another worker won the port: it serves the same keys
    server.listen(9181, "127.0.0.1", () => resolve());
  });
}
