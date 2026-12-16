#!/usr/bin/env python3
"""Painel local de produtos da Eliana Tricot.

Uso:
    python tools/produtos/app.py

Sobe apenas em 127.0.0.1:8787, exige o token aleatório impresso no terminal,
lê DATABASE_URL do arquivo .env.local (nunca versionado e nunca exibido) e
conversa com o Neon usando um role de administração separado do role do site.
"""

from __future__ import annotations

import io
import json
import os
import re
import secrets
import shutil
import subprocess
import sys
import urllib.parse
from datetime import datetime
from http import cookies
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

try:
    import psycopg
    from psycopg.rows import dict_row
    from PIL import Image, ImageOps, UnidentifiedImageError
except ImportError as exc:  # pragma: no cover
    print("Dependências ausentes. Rode: python -m pip install -r tools/produtos/requirements.txt")
    print(f"Detalhe: {exc}")
    sys.exit(1)

ROOT = Path(__file__).resolve().parents[2]
TOOLS_DIR = Path(__file__).resolve().parent
TEMPLATE_FILE = TOOLS_DIR / "templates" / "index.html"
PUBLIC_PRODUCTS = ROOT / "public" / "products"
ENV_LOCAL = ROOT / ".env.local"

HOST = "127.0.0.1"
PORT = 8787
PANEL_TOKEN = secrets.token_urlsafe(24)
ALLOWED_ORIGINS = {f"http://{HOST}:{PORT}", f"http://localhost:{PORT}"}
ALLOWED_HOSTS = {f"{HOST}:{PORT}", f"localhost:{PORT}"}

SLUG_RE = re.compile(r"^[a-z0-9-]{1,80}$")
IMAGE_URL_RE = re.compile(r"^/products/[a-z0-9-]+/[a-z0-9._-]+\.webp$")
HOSTNAME_RE = re.compile(r"^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$")
ALLOWED_MARKET_HOSTS = {
    "tiktokshop": ["tiktok.com", "www.tiktok.com", "shop.tiktok.com", "vm.tiktok.com", "vt.tiktok.com"],
    "shopee": ["shopee.com.br", "s.shopee.com.br", "shp.ee"],
}
MARKETPLACE_LABELS = {"tiktokshop": "TikTok Shop", "shopee": "Shopee"}
ALLOWED_SIZES = {"PP", "P", "M", "G", "GG", "U"}
HEX_RE = re.compile(r"^#[0-9a-fA-F]{3,8}$")
MAX_UPLOAD_BYTES = 10 * 1024 * 1024
MAX_IMAGE_WIDTH = 1080
THUMB_WIDTH = 480

IMG_FORMATS = {"JPEG", "PNG", "WEBP"}
CONTENT_TYPE_FORMATS = {"image/jpeg": "JPEG", "image/png": "PNG", "image/webp": "WEBP"}


def load_env_local() -> str:
    if not ENV_LOCAL.is_file():
        return ""
    for raw_line in ENV_LOCAL.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        if key.strip() == "DATABASE_URL":
            value = value.strip().strip('"').strip("'")
            return value
    return ""


DATABASE_URL = load_env_local() or os.environ.get("DATABASE_URL", "")
if not DATABASE_URL:
    print("DATABASE_URL não encontrada em .env.local. Configure o arquivo e rode novamente.")
    sys.exit(1)

SECRETS_TO_SCRUB = [DATABASE_URL]
try:
    parsed_db = urllib.parse.urlsplit(DATABASE_URL)
    if parsed_db.password:
        SECRETS_TO_SCRUB.append(urllib.parse.unquote(parsed_db.password))
except ValueError:
    pass


def scrub(text: str) -> str:
    for secret in SECRETS_TO_SCRUB:
        if secret:
            text = text.replace(secret, "***")
    return text


def db_connect():
    return psycopg.connect(DATABASE_URL, connect_timeout=15, row_factory=dict_row)


def json_bytes(payload: object) -> bytes:
    return json.dumps(payload, ensure_ascii=False).encode("utf-8")


# ---------------------------------------------------------------------------
# Validações (espelham src/lib/marketplace.ts e src/lib/format.ts)
# ---------------------------------------------------------------------------


def validate_link(raw: object, marketplace: str) -> tuple[str | None, str | None]:
    if marketplace not in ALLOWED_MARKET_HOSTS:
        return None, "Marketplace inválido"
    if not isinstance(raw, str):
        return None, "URL inválida"
    raw = raw.strip()
    if not raw:
        return None, None
    if len(raw) > 2048:
        return None, "URL muito longa"
    if re.search(r"[\s\x00-\x1f\x7f\\]", raw):
        return None, "URL contém caracteres inválidos"
    try:
        parsed = urllib.parse.urlsplit(raw)
    except ValueError:
        return None, "URL inválida"
    if parsed.scheme != "https":
        return None, "Use um link https://"
    if parsed.username or parsed.password:
        return None, "URL não pode ter usuário/senha"
    if "@" in parsed.netloc:
        return None, "URL não pode ter usuário/senha"
    try:
        port = parsed.port
    except ValueError:
        return None, "Porta inválida"
    if port is not None:
        return None, "URL não pode ter porta explícita"
    hostname = (parsed.hostname or "").lower()
    if not hostname or len(hostname) > 253:
        return None, "Domínio inválido"
    if not HOSTNAME_RE.match(hostname):
        return None, "Domínio inválido"
    if any(label.startswith("xn--") for label in hostname.split(".")):
        return None, "Domínio não permitido"
    if parsed.netloc.lower() != hostname:
        return None, "Domínio inválido"
    if hostname not in ALLOWED_MARKET_HOSTS[marketplace]:
        return None, f"Domínio fora da lista permitida para {MARKETPLACE_LABELS[marketplace]}"
    return raw, None


def clean_text(value: object, max_len: int) -> str:
    if not isinstance(value, str):
        return ""
    text = value.replace("\x00", "").strip()
    return text[:max_len]


def parse_price_cents(value: object) -> tuple[int | None, str | None]:
    if value is None or value == "":
        return None, None
    if isinstance(value, bool):
        return None, "Preço inválido"
    if isinstance(value, int):
        cents = value
    elif isinstance(value, float):
        cents = int(round(value))
    else:
        raw = str(value).strip()
        if raw == "":
            return None, None
        # Aceita "129,90", "129.90" ou "12990" (centavos).
        cleaned = raw.replace("R$", "").replace(" ", "")
        if "," in cleaned and "." in cleaned:
            cleaned = cleaned.replace(".", "").replace(",", ".")
        elif "," in cleaned:
            cleaned = cleaned.replace(",", ".")
        try:
            cents = int(round(float(cleaned) * 100))
        except ValueError:
            return None, "Preço inválido"
    if cents < 0 or cents > 100_000_000:
        return None, "Preço fora do intervalo"
    return cents, None


def parse_colors(value: object) -> tuple[list[dict], str | None]:
    if value is None:
        return [], None
    if not isinstance(value, list):
        return [], "Cores inválidas"
    colors = []
    for item in value[:12]:
        if not isinstance(item, dict):
            continue
        name = clean_text(item.get("name"), 60)
        hex_value = clean_text(item.get("hex"), 9)
        if not name:
            continue
        if not HEX_RE.match(hex_value):
            hex_value = "#DFC9A5"
        colors.append({"name": name, "hex": hex_value})
    return colors, None


def parse_sizes(value: object) -> tuple[list[str], str | None]:
    if value is None:
        return [], None
    if not isinstance(value, list):
        return [], "Tamanhos inválidos"
    sizes: list[str] = []
    for item in value[:20]:
        if not isinstance(item, str):
            continue
        size = item.strip().upper()[:4]
        if not size:
            continue
        if size not in ALLOWED_SIZES:
            return [], f"Tamanho não permitido: {size}"
        if size not in sizes:
            sizes.append(size)
    return sizes, None


def safe_product_dir(slug: str) -> Path:
    if not SLUG_RE.match(slug):
        raise ValueError("Slug inválido")
    target = (PUBLIC_PRODUCTS / slug).resolve()
    base = PUBLIC_PRODUCTS.resolve()
    if base != target and base not in target.parents:
        raise ValueError("Caminho inválido")
    return target


def validate_image_entry(entry: object, slug: str) -> dict | None:
    if not isinstance(entry, dict):
        return None
    url = entry.get("url")
    thumb = entry.get("thumb_url") or entry.get("thumbUrl")
    alt = clean_text(entry.get("alt"), 180)
    if not isinstance(url, str) or not IMAGE_URL_RE.match(url):
        return None
    if f"/products/{slug}/" not in url or ".." in url:
        return None
    thumb_url = None
    if isinstance(thumb, str) and thumb:
        if not IMAGE_URL_RE.match(thumb) or f"/products/{slug}/" not in thumb or ".." in thumb:
            return None
        thumb_url = thumb
    return {"url": url, "thumb_url": thumb_url, "alt": alt}


# ---------------------------------------------------------------------------
# Imagens
# ---------------------------------------------------------------------------


def process_image(data: bytes, declared_type: str, slug: str) -> tuple[str, str]:
    if declared_type not in CONTENT_TYPE_FORMATS:
        raise ValueError("Formato permitido: JPG, PNG ou WebP")
    if len(data) == 0 or len(data) > MAX_UPLOAD_BYTES:
        raise ValueError("Arquivo vazio ou maior que 10 MB")
    try:
        with Image.open(io.BytesIO(data)) as probe:
            probe.verify()
        with Image.open(io.BytesIO(data)) as original:
            fmt = original.format or ""
            if fmt not in IMG_FORMATS or fmt != CONTENT_TYPE_FORMATS[declared_type]:
                raise ValueError("Arquivo não é uma imagem JPG, PNG ou WebP válida")
            if getattr(original, "is_animated", False):
                raise ValueError("Imagens animadas não são aceitas")
            image = ImageOps.exif_transpose(original)
            # Copia somente os pixels: remove EXIF, GPS e demais metadados.
            has_alpha = image.mode in ("RGBA", "LA") or (
                image.mode == "P" and "transparency" in image.info
            )
            work = image.convert("RGBA" if has_alpha else "RGB")
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        if isinstance(exc, ValueError):
            raise
        raise ValueError("Arquivo de imagem inválido") from exc

    folder = safe_product_dir(slug)
    folder.mkdir(parents=True, exist_ok=True)
    base = f"{slug}-{secrets.token_hex(4)}"
    # Garante nome único.
    while (folder / f"{base}.webp").exists():
        base = f"{slug}-{secrets.token_hex(4)}"

    def resize_to(img: Image.Image, max_width: int) -> Image.Image:
        if img.width <= max_width:
            return img
        height = max(1, int(round(img.height * (max_width / img.width))))
        return img.resize((max_width, height), Image.LANCZOS)

    main = resize_to(work, MAX_IMAGE_WIDTH)
    save_kwargs = {"format": "WEBP", "quality": 82, "method": 6}
    main.save(folder / f"{base}.webp", **save_kwargs)
    thumb = resize_to(work, THUMB_WIDTH)
    thumb.save(folder / f"{base}-thumb.webp", format="WEBP", quality=80, method=6)
    return f"/products/{slug}/{base}.webp", f"/products/{slug}/{base}-thumb.webp"


# ---------------------------------------------------------------------------
# Regras de negócio
# ---------------------------------------------------------------------------


def list_products() -> list[dict]:
    with db_connect() as conn, conn.cursor() as cur:
        cur.execute(
            """
            select
              p.id::text as id, p.slug, p.name, coalesce(p.category, '') as category,
              coalesce(p.description, '') as description,
              coalesce(p.composition, '') as composition,
              p.price_cents, p.colors, p.sizes, p.featured, p.active, p.sort_order,
              coalesce((
                select json_agg(json_build_object(
                  'url', i.url, 'thumb_url', i.thumb_url, 'alt', i.alt
                ) order by i.sort_order asc, i.created_at asc)
                from product_images i where i.product_id = p.id
              ), '[]'::json) as images,
              coalesce((
                select json_object_agg(l.marketplace, l.url)
                from product_links l where l.product_id = p.id
              ), '{}'::json) as links
            from products p
            order by p.sort_order asc, p.created_at asc
            """
        )
        rows = cur.fetchall()
    for row in rows:
        if not isinstance(row["links"], dict):
            row["links"] = {}
        if not isinstance(row["images"], list):
            row["images"] = []
    return rows


def verify_saved_files(slug: str, images: list[dict]) -> None:
    folder = safe_product_dir(slug)
    if not folder.exists():
        return
    keep = set()
    for image in images:
        for key in ("url", "thumb_url"):
            value = image.get(key)
            if value:
                keep.add(Path(value).name)
    for child in folder.iterdir():
        if child.is_file() and child.name not in keep:
            try:
                child.unlink()
            except OSError:
                pass


def save_product(payload: dict) -> dict:
    if not isinstance(payload, dict):
        raise ValueError("Dados inválidos")
    name = clean_text(payload.get("name"), 160)
    slug = clean_text(payload.get("slug"), 80).lower()
    category = clean_text(payload.get("category"), 80) or None
    description = clean_text(payload.get("description"), 2000) or None
    composition = clean_text(payload.get("composition"), 300) or None
    if not name:
        raise ValueError("Informe o nome do produto")
    if not SLUG_RE.match(slug):
        raise ValueError("Slug deve usar apenas letras minúsculas, números e hífen (até 80)")
    price_cents, price_error = parse_price_cents(payload.get("price_cents"))
    if price_error:
        raise ValueError(price_error)
    colors, colors_error = parse_colors(payload.get("colors"))
    if colors_error:
        raise ValueError(colors_error)
    sizes, sizes_error = parse_sizes(payload.get("sizes"))
    if sizes_error:
        raise ValueError(sizes_error)
    featured = bool(payload.get("featured"))
    active = bool(payload.get("active", True))

    raw_images = payload.get("images") or []
    if not isinstance(raw_images, list):
        raise ValueError("Imagens inválidas")
    images: list[dict] = []
    for entry in raw_images[:12]:
        parsed_entry = validate_image_entry(entry, slug)
        if not parsed_entry:
            raise ValueError("Imagem inválida (use fotos enviadas pelo próprio painel)")
        if not parsed_entry["alt"]:
            parsed_entry["alt"] = name
        images.append(parsed_entry)

    links_payload = payload.get("links") or {}
    if not isinstance(links_payload, dict):
        raise ValueError("Links inválidos")
    links: dict[str, str] = {}
    for marketplace in ALLOWED_MARKET_HOSTS:
        raw_url = links_payload.get(marketplace, "")
        url, link_error = validate_link(raw_url, marketplace)
        if link_error:
            raise ValueError(f"{MARKETPLACE_LABELS[marketplace]}: {link_error}")
        if url:
            links[marketplace] = url
    unknown = [key for key in links_payload if key not in ALLOWED_MARKET_HOSTS]
    if unknown:
        raise ValueError("Marketplace não permitido")

    product_id = clean_text(payload.get("id"), 64) or None
    if product_id and not re.match(r"^[0-9a-fA-F-]{36}$", product_id):
        raise ValueError("Identificador inválido")

    with db_connect() as conn:
        with conn.transaction():
            with conn.cursor() as cur:
                if product_id:
                    cur.execute(
                        """
                        update products set
                          slug = %s, name = %s, category = %s, description = %s,
                          composition = %s, price_cents = %s, colors = %s::jsonb,
                          sizes = %s::jsonb, featured = %s, active = %s, updated_at = now()
                        where id = %s returning id::text as id, sort_order
                        """,
                        (
                            slug, name, category, description, composition, price_cents,
                            json.dumps(colors, ensure_ascii=False), json.dumps(sizes),
                            featured, active, product_id,
                        ),
                    )
                    row = cur.fetchone()
                    if not row:
                        raise ValueError("Produto não encontrado")
                    saved_id = row["id"]
                else:
                    cur.execute("select coalesce(max(sort_order) + 1, 0) as next from products")
                    next_order = cur.fetchone()["next"]
                    cur.execute(
                        """
                        insert into products (
                          slug, name, category, description, composition, price_cents,
                          colors, sizes, featured, active, sort_order
                        ) values (%s,%s,%s,%s,%s,%s,%s::jsonb,%s::jsonb,%s,%s,%s)
                        returning id::text as id
                        """,
                        (
                            slug, name, category, description, composition, price_cents,
                            json.dumps(colors, ensure_ascii=False), json.dumps(sizes),
                            featured, active, next_order,
                        ),
                    )
                    saved_id = cur.fetchone()["id"]

                cur.execute("delete from product_images where product_id = %s", (saved_id,))
                for index, image in enumerate(images):
                    cur.execute(
                        """
                        insert into product_images (product_id, url, thumb_url, alt, sort_order)
                        values (%s, %s, %s, %s, %s)
                        """,
                        (saved_id, image["url"], image["thumb_url"], image["alt"], index),
                    )

                cur.execute("delete from product_links where product_id = %s", (saved_id,))
                for marketplace, url in links.items():
                    cur.execute(
                        """
                        insert into product_links (product_id, marketplace, url, active)
                        values (%s, %s, %s, true)
                        """,
                        (saved_id, marketplace, url),
                    )

    verify_saved_files(slug, images)
    return {"id": saved_id, "slug": slug, "saved": True}


def delete_product(product_id: str) -> dict:
    if not re.match(r"^[0-9a-fA-F-]{36}$", product_id):
        raise ValueError("Identificador inválido")
    with db_connect() as conn:
        with conn.transaction():
            with conn.cursor() as cur:
                cur.execute("delete from products where id = %s returning slug", (product_id,))
                row = cur.fetchone()
                if not row:
                    raise ValueError("Produto não encontrado")
                slug = row["slug"]
    if SLUG_RE.match(slug):
        folder = safe_product_dir(slug)
        if folder.exists():
            shutil.rmtree(folder, ignore_errors=True)
    return {"deleted": True}


def toggle_product(product_id: str, active: bool) -> dict:
    if not re.match(r"^[0-9a-fA-F-]{36}$", product_id):
        raise ValueError("Identificador inválido")
    with db_connect() as conn, conn.cursor() as cur:
        cur.execute(
            "update products set active = %s, updated_at = now() where id = %s returning id",
            (bool(active), product_id),
        )
        if not cur.fetchone():
            raise ValueError("Produto não encontrado")
        conn.commit()
    return {"updated": True, "active": bool(active)}


def reorder_products(ids: object) -> dict:
    if not isinstance(ids, list) or not all(
        isinstance(item, str) and re.match(r"^[0-9a-fA-F-]{36}$", item) for item in ids
    ):
        raise ValueError("Ordem inválida")
    with db_connect() as conn:
        with conn.transaction():
            with conn.cursor() as cur:
                for index, product_id in enumerate(ids):
                    cur.execute(
                        "update products set sort_order = %s, updated_at = now() where id = %s",
                        (index, product_id),
                    )
    return {"reordered": True}


def run_publish() -> dict:
    logs: list[dict] = []
    env = os.environ.copy()
    npm_bin = shutil.which("npm") or ("npm.cmd" if os.name == "nt" else "npm")

    def run(cmd: list[str], label: str, timeout: int = 600) -> bool:
        try:
            result = subprocess.run(
                cmd, cwd=str(ROOT), shell=False, capture_output=True, text=True,
                timeout=timeout, env=env,
            )
            out = scrub((result.stdout or "") + (result.stderr or "")).strip()
            logs.append({"cmd": label, "code": result.returncode, "out": out[-4000:]})
            return result.returncode == 0
        except FileNotFoundError:
            logs.append({"cmd": label, "code": 127, "out": "Comando não encontrado"})
            return False
        except subprocess.TimeoutExpired:
            logs.append({"cmd": label, "code": 124, "out": "Tempo esgotado"})
            return False

    # Comandos fixos, sem shell e sem texto vindo do navegador.
    if not run(["git", "add", "public/products"], "git add public/products"):
        return {"ok": False, "logs": logs}
    check = subprocess.run(
        ["git", "diff", "--cached", "--quiet"], cwd=str(ROOT), shell=False, capture_output=True
    )
    if check.returncode == 0:
        logs.append({"cmd": "git diff --cached", "code": 0, "out": "Nenhuma alteração em public/products."})
        return {"ok": True, "logs": logs}
    if not run(
        ["git", "commit", "-m", "chore(produtos): atualiza fotos do catálogo"],
        "git commit -m 'chore(produtos): atualiza fotos do catálogo'",
        120,
    ):
        return {"ok": False, "logs": logs}
    if not run(["git", "push"], "git push", 180):
        return {"ok": False, "logs": logs}
    package_json = ROOT / "package.json"
    has_deploy = False
    try:
        has_deploy = "deploy" in json.loads(package_json.read_text(encoding="utf-8")).get("scripts", {})
    except (OSError, ValueError):
        has_deploy = False
    if has_deploy:
        if not run([npm_bin, "run", "deploy"], "npm run deploy", 900):
            return {"ok": False, "logs": logs}
    else:
        logs.append({"cmd": "npm run deploy", "code": 0, "out": "Script deploy não configurado."})
    return {"ok": True, "logs": logs}


# ---------------------------------------------------------------------------
# HTTP
# ---------------------------------------------------------------------------


class PanelHandler(BaseHTTPRequestHandler):
    server_version = "ElianaPainel/1.0"
    sys_version = ""

    def log_message(self, fmt: str, *args) -> None:  # noqa: A003
        # Nunca imprime query string (token) nem cabeçalhos no terminal.
        path = urllib.parse.urlsplit(self.path).path
        sys.stderr.write(f"[painel] {self.command} {path}\n")

    # -- helpers ------------------------------------------------------------
    def send_json(self, status: int, payload: object) -> None:
        body = json_bytes(payload)
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.end_headers()
        self.wfile.write(body)

    def send_html(self, status: int, html: str, extra_headers: dict | None = None) -> None:
        body = html.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "no-referrer")
        csp = (
            "default-src 'self'; script-src 'self' 'unsafe-inline'; "
            "style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; "
            "connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
        )
        self.send_header("Content-Security-Policy", csp)
        for key, value in (extra_headers or {}).items():
            self.send_header(key, value)
        self.end_headers()
        self.wfile.write(body)

    def host_ok(self) -> bool:
        host = (self.headers.get("Host") or "").strip().lower()
        return host in ALLOWED_HOSTS

    def origin_ok(self) -> bool:
        origin = self.headers.get("Origin")
        if origin is None:
            return True
        return origin.strip().lower() in ALLOWED_ORIGINS

    def token_from_cookie(self) -> str:
        raw = self.headers.get("Cookie") or ""
        jar: cookies.SimpleCookie = cookies.SimpleCookie()
        try:
            jar.load(raw)
        except cookies.CookieError:
            return ""
        morsel = jar.get("panel_token")
        return morsel.value if morsel else ""

    def require_api_auth(self) -> bool:
        if not self.host_ok():
            self.send_json(403, {"error": "Host não permitido"})
            return False
        if not self.origin_ok():
            self.send_json(403, {"error": "Origem não permitida"})
            return False
        token = self.headers.get("X-Panel-Token") or ""
        if not secrets.compare_digest(token, PANEL_TOKEN):
            self.send_json(401, {"error": "Token inválido"})
            return False
        return True

    def read_json(self) -> dict:
        try:
            length = int(self.headers.get("Content-Length") or "0")
        except ValueError:
            raise ValueError("Requisição inválida")
        if length <= 0 or length > 1_500_000:
            raise ValueError("Corpo inválido ou muito grande")
        raw = self.rfile.read(length)
        try:
            data = json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, ValueError) as exc:
            raise ValueError("JSON inválido") from exc
        if not isinstance(data, dict):
            raise ValueError("JSON inválido")
        return data

    # -- rotas --------------------------------------------------------------
    def do_GET(self) -> None:  # noqa: N802
        if not self.host_ok():
            self.send_json(403, {"error": "Host não permitido"})
            return
        parsed = urllib.parse.urlsplit(self.path)
        path = parsed.path
        query = urllib.parse.parse_qs(parsed.query)

        if path == "/":
            query_token = (query.get("token") or [""])[0]
            cookie_token = self.token_from_cookie()
            if query_token and secrets.compare_digest(query_token, PANEL_TOKEN):
                cookie = (
                    f"panel_token={PANEL_TOKEN}; Path=/; SameSite=Strict; Max-Age=86400"
                )
                self.send_html(302, "", {"Set-Cookie": cookie, "Location": "/"})
                return
            if cookie_token and secrets.compare_digest(cookie_token, PANEL_TOKEN):
                try:
                    html = TEMPLATE_FILE.read_text(encoding="utf-8")
                except OSError:
                    self.send_json(500, {"error": "Template ausente"})
                    return
                self.send_html(200, html)
                return
            self.send_html(
                401,
                """<!doctype html><html lang="pt-BR"><meta charset="utf-8">
                <title>Painel · Eliana Tricot</title>
                <body style="font-family:system-ui;background:#FBF8F3;color:#2A2520;padding:40px">
                <h1 style="font-family:Georgia,serif">Painel de produtos</h1>
                <p>Abra a página com o endereço completo impresso no terminal (inclui o token da execução).</p>
                </body></html>""",
            )
            return

        if path.startswith("/produtos/"):
            # Miniaturas locais para o preview do painel (somente dentro de public/products).
            rel = urllib.parse.unquote(path[len("/produtos/"):])
            try:
                target = (PUBLIC_PRODUCTS / rel).resolve()
                base = PUBLIC_PRODUCTS.resolve()
                if base not in target.parents or not target.is_file() or target.suffix.lower() != ".webp":
                    raise ValueError
            except ValueError:
                self.send_json(404, {"error": "Arquivo não encontrado"})
                return
            data = target.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", "image/webp")
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(data)
            return

        if path == "/api/products":
            if not self.require_api_auth():
                return
            try:
                self.send_json(200, {"products": list_products()})
            except Exception as exc:  # noqa: BLE001
                self.send_json(500, {"error": f"Falha ao consultar o banco: {type(exc).__name__}"})
            return

        if path == "/api/health":
            if not self.require_api_auth():
                return
            self.send_json(200, {"ok": True})
            return

        self.send_json(404, {"error": "Não encontrado"})

    def do_POST(self) -> None:  # noqa: N802
        if not self.require_api_auth():
            return
        parsed = urllib.parse.urlsplit(self.path)
        path = parsed.path
        query = urllib.parse.parse_qs(parsed.query)
        try:
            if path == "/api/products":
                payload = self.read_json()
                result = save_product(payload)
                self.send_json(200, result)
                return

            if path == "/api/reorder":
                payload = self.read_json()
                self.send_json(200, reorder_products(payload.get("ids")))
                return

            if path == "/api/publish":
                # Publish não aceita dados do usuário.
                self.read_json() if (self.headers.get("Content-Length") or "0") != "0" else None
                self.send_json(200, run_publish())
                return

            m_toggle = re.match(r"^/api/products/([0-9a-fA-F-]{36})/toggle$", path)
            if m_toggle:
                payload = self.read_json()
                self.send_json(200, toggle_product(m_toggle.group(1), bool(payload.get("active"))))
                return

            if path == "/api/upload":
                slug = (query.get("slug") or [""])[0].strip().lower()
                if not SLUG_RE.match(slug):
                    raise ValueError("Defina um slug válido antes de enviar fotos")
                declared_type = (self.headers.get("Content-Type") or "").split(";")[0].strip().lower()
                if declared_type not in CONTENT_TYPE_FORMATS:
                    raise ValueError("Envie apenas JPG, PNG ou WebP")
                try:
                    length = int(self.headers.get("Content-Length") or "0")
                except ValueError:
                    raise ValueError("Requisição inválida")
                if length <= 0 or length > MAX_UPLOAD_BYTES:
                    raise ValueError("Cada foto pode ter no máximo 10 MB")
                data = self.rfile.read(length)
                url, thumb_url = process_image(data, declared_type, slug)
                self.send_json(200, {"url": url, "thumb_url": thumb_url})
                return

            self.send_json(404, {"error": "Não encontrado"})
        except ValueError as exc:
            self.send_json(400, {"error": str(exc)})
        except Exception as exc:  # noqa: BLE001
            self.send_json(500, {"error": f"Erro interno: {type(exc).__name__}"})

    def do_DELETE(self) -> None:  # noqa: N802
        if not self.require_api_auth():
            return
        path = urllib.parse.urlsplit(self.path).path
        m_del = re.match(r"^/api/products/([0-9a-fA-F-]{36})$", path)
        try:
            if m_del:
                self.send_json(200, delete_product(m_del.group(1)))
                return
            self.send_json(404, {"error": "Não encontrado"})
        except ValueError as exc:
            self.send_json(400, {"error": str(exc)})
        except Exception as exc:  # noqa: BLE001
            self.send_json(500, {"error": f"Erro interno: {type(exc).__name__}"})


def main() -> None:
    if not TEMPLATE_FILE.is_file():
        print("Template do painel não encontrado:", TEMPLATE_FILE)
        sys.exit(1)
    try:
        PUBLIC_PRODUCTS.mkdir(parents=True, exist_ok=True)
    except OSError as exc:
        print("Não foi possível acessar public/products:", exc)
        sys.exit(1)

    server = ThreadingHTTPServer((HOST, PORT), PanelHandler)
    print("─" * 62)
    print("  Eliana Tricot · Painel local de produtos")
    print("─" * 62)
    print(f"  Abra no navegador:  http://{HOST}:{PORT}/?token={PANEL_TOKEN}")
    print("  O token muda a cada execução. Não compartilhe este link.")
    print("  Encerre com Ctrl+C.")
    print(f"  Iniciado em {datetime.now().strftime('%d/%m/%Y %H:%M:%S')}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nPainel encerrado.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
