"""
Sentinel AI - Backend Python
Crawler nyata + Feature Extraction + ML Pipeline
"""

import re
import time
import urllib.parse
from dataclasses import dataclass, field
from typing import Optional

import requests
from bs4 import BeautifulSoup


HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (compatible; SentinelAI/1.0; +https://sentinel.ai)"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "id,en-US;q=0.9,en;q=0.8",
}

TIMEOUT = 10  # detik


@dataclass
class CrawlResult:
    url: str
    status_code: int
    final_url: str
    is_https: bool
    response_time_ms: float

    # Security headers (1 = ADA, 0 = TIDAK ADA)
    has_csp: int = 0
    has_hsts: int = 0
    has_x_frame: int = 0
    has_x_content_type: int = 0
    has_referrer_policy: int = 0
    has_permissions_policy: int = 0
    server_header: str = ""
    x_powered_by: str = ""

    # Cookie analysis
    total_cookies: int = 0
    cookies_without_secure: int = 0
    cookies_without_httponly: int = 0
    cookies_without_samesite: int = 0

    # HTML analysis
    forms_count: int = 0
    inputs_count: int = 0
    password_inputs: int = 0
    hidden_inputs: int = 0
    has_login_form: int = 0
    external_scripts: int = 0
    inline_scripts: int = 0
    has_eval: int = 0
    has_document_write: int = 0
    has_inner_html: int = 0
    html_comments: int = 0
    links_count: int = 0
    external_links: int = 0

    # URL analysis
    has_query_params: int = 0
    query_param_count: int = 0
    has_redirect_param: int = 0
    has_admin_path: int = 0
    has_login_path: int = 0
    path_depth: int = 0

    # Additional checks
    directory_listing: int = 0
    server_info_length: int = 0
    exposes_stack: int = 0
    has_old_crypto_ref: int = 0

    # Crawled sub-pages
    pages_crawled: int = 1
    error: Optional[str] = None


def _analyze_cookies(response: requests.Response) -> dict:
    cookies = response.cookies
    total = len(cookies)
    without_secure = 0
    without_httponly = 0
    without_samesite = 0

    raw_set_cookie = response.headers.get("Set-Cookie", "")
    # Periksa atribut pada raw header (lebih akurat)
    cookie_blocks = re.split(r",(?=[^;]*=)", raw_set_cookie)
    for block in cookie_blocks:
        b = block.lower()
        if "secure" not in b:
            without_secure += 1
        if "httponly" not in b:
            without_httponly += 1
        if "samesite" not in b:
            without_samesite += 1

    # fallback: jika Set-Cookie tunggal
    if total > 0 and not cookie_blocks[0]:
        for c in cookies:
            without_secure += 1
            without_httponly += 1
            without_samesite += 1

    return {
        "total": max(total, len(cookie_blocks) if cookie_blocks[0] else 0),
        "without_secure": without_secure,
        "without_httponly": without_httponly,
        "without_samesite": without_samesite,
    }


def _analyze_html(html: str, base_url: str) -> dict:
    soup = BeautifulSoup(html, "lxml")
    parsed_base = urllib.parse.urlparse(base_url)
    base_domain = parsed_base.netloc

    forms = soup.find_all("form")
    inputs = soup.find_all("input")
    password_inputs = [i for i in inputs if i.get("type", "").lower() == "password"]
    hidden_inputs = [i for i in inputs if i.get("type", "").lower() == "hidden"]

    has_login_form = 0
    for form in forms:
        action = (form.get("action") or "").lower()
        form_html = str(form).lower()
        if any(kw in action or kw in form_html for kw in ["login", "signin", "sign-in", "auth", "password"]):
            has_login_form = 1
            break

    scripts = soup.find_all("script")
    inline_scripts = [s for s in scripts if not s.get("src")]
    external_scripts = [s for s in scripts if s.get("src")]

    inline_text = " ".join(s.get_text() for s in inline_scripts)
    has_eval = 1 if re.search(r"\beval\s*\(", inline_text) else 0
    has_document_write = 1 if re.search(r"document\.write\s*\(", inline_text) else 0
    has_inner_html = 1 if re.search(r"\.innerHTML\s*=", inline_text) else 0
    has_old_crypto = 1 if re.search(r"\b(md5|sha1|des|rc4)\b", inline_text, re.I) else 0

    comments = soup.find_all(string=lambda t: isinstance(t, str) and t.strip().startswith("<!--"))
    # pakai Comment type
    from bs4 import Comment
    comments = soup.find_all(string=lambda t: isinstance(t, Comment))

    links = soup.find_all("a", href=True)
    external_links = 0
    for link in links:
        href = link["href"]
        parsed = urllib.parse.urlparse(href)
        if parsed.netloc and parsed.netloc != base_domain:
            external_links += 1

    directory_listing = 0
    html_lower = html.lower()
    if (
        "index of /" in html_lower
        or "parent directory" in html_lower
        or ("<title>index of" in html_lower)
    ):
        directory_listing = 1

    exposes_stack = 0
    stack_patterns = [
        r"traceback \(most recent call last\)",
        r"at \w+\.\w+\([\w\.]+:\d+\)",
        r"stack trace:",
        r"exception in thread",
        r"syntax error.*line \d+",
        r"undefined method",
        r"NullPointerException",
        r"SQLException",
        r"ORA-\d+",
    ]
    for pat in stack_patterns:
        if re.search(pat, html, re.I):
            exposes_stack = 1
            break

    return {
        "forms_count": len(forms),
        "inputs_count": len(inputs),
        "password_inputs": len(password_inputs),
        "hidden_inputs": len(hidden_inputs),
        "has_login_form": has_login_form,
        "external_scripts": len(external_scripts),
        "inline_scripts": len(inline_scripts),
        "has_eval": has_eval,
        "has_document_write": has_document_write,
        "has_inner_html": has_inner_html,
        "html_comments": len(comments),
        "links_count": len(links),
        "external_links": external_links,
        "directory_listing": directory_listing,
        "exposes_stack": exposes_stack,
        "has_old_crypto_ref": has_old_crypto,
    }


def _analyze_url(url: str) -> dict:
    parsed = urllib.parse.urlparse(url)
    params = urllib.parse.parse_qs(parsed.query)
    redirect_params = {"next", "redirect", "url", "return", "returnurl", "goto", "dest", "destination", "target", "redir"}
    has_redirect = int(any(k.lower() in redirect_params for k in params))
    path = parsed.path.lower()
    has_admin = int(bool(re.search(r"/(admin|administrator|wp-admin|panel|cpanel|phpmyadmin)", path)))
    has_login = int(bool(re.search(r"/(login|signin|sign-in|auth|account|masuk)", path)))
    path_depth = len([p for p in path.split("/") if p])
    return {
        "has_query_params": int(bool(parsed.query)),
        "query_param_count": len(params),
        "has_redirect_param": has_redirect,
        "has_admin_path": has_admin,
        "has_login_path": has_login,
        "path_depth": path_depth,
    }


def crawl(url: str, follow_links: bool = True) -> CrawlResult:
    """
    Lakukan HTTP request nyata ke URL target, analisis semua aspek keamanan.
    """
    if not url.startswith(("http://", "https://")):
        url = "https://" + url

    result = CrawlResult(
        url=url,
        status_code=0,
        final_url=url,
        is_https=url.startswith("https://"),
        response_time_ms=0,
    )

    try:
        start = time.time()
        resp = requests.get(
            url,
            headers=HEADERS,
            timeout=TIMEOUT,
            allow_redirects=True,
            verify=False,  # Beberapa target pakai self-signed cert
        )
        elapsed = (time.time() - start) * 1000

        result.status_code = resp.status_code
        result.final_url = resp.url
        result.is_https = resp.url.startswith("https://")
        result.response_time_ms = round(elapsed, 1)

        # --- Security Headers ---
        h = {k.lower(): v for k, v in resp.headers.items()}
        result.has_csp = int("content-security-policy" in h)
        result.has_hsts = int("strict-transport-security" in h)
        result.has_x_frame = int("x-frame-options" in h)
        result.has_x_content_type = int("x-content-type-options" in h)
        result.has_referrer_policy = int("referrer-policy" in h)
        result.has_permissions_policy = int("permissions-policy" in h)
        result.server_header = h.get("server", "")
        result.x_powered_by = h.get("x-powered-by", "")
        result.server_info_length = len(result.server_header) + len(result.x_powered_by)

        # --- Cookies ---
        ck = _analyze_cookies(resp)
        result.total_cookies = ck["total"]
        result.cookies_without_secure = ck["without_secure"]
        result.cookies_without_httponly = ck["without_httponly"]
        result.cookies_without_samesite = ck["without_samesite"]

        # --- HTML ---
        content_type = h.get("content-type", "")
        if "text/html" in content_type or resp.text.strip().startswith("<"):
            html_data = _analyze_html(resp.text, resp.url)
            for k, v in html_data.items():
                setattr(result, k, v)

        # --- URL ---
        url_data = _analyze_url(resp.url)
        for k, v in url_data.items():
            setattr(result, k, v)

        # --- Crawl sub-pages (terbatas 5 halaman tambahan) ---
        if follow_links and resp.status_code == 200:
            soup = BeautifulSoup(resp.text, "lxml")
            parsed_base = urllib.parse.urlparse(resp.url)
            base = f"{parsed_base.scheme}://{parsed_base.netloc}"
            visited = {resp.url}
            count = 0

            for a in soup.find_all("a", href=True):
                if count >= 5:
                    break
                href = a["href"]
                if href.startswith("/"):
                    href = base + href
                elif not href.startswith("http"):
                    continue

                parsed_href = urllib.parse.urlparse(href)
                if parsed_href.netloc != parsed_base.netloc:
                    continue
                if href in visited:
                    continue
                visited.add(href)

                try:
                    sub = requests.get(href, headers=HEADERS, timeout=5, allow_redirects=True, verify=False)
                    if "text/html" in sub.headers.get("content-type", ""):
                        sub_data = _analyze_html(sub.text, href)
                        # Akumulasi temuan
                        result.forms_count += sub_data["forms_count"]
                        result.inputs_count += sub_data["inputs_count"]
                        result.inline_scripts += sub_data["inline_scripts"]
                        if sub_data["has_eval"]: result.has_eval = 1
                        if sub_data["has_document_write"]: result.has_document_write = 1
                        if sub_data["has_inner_html"]: result.has_inner_html = 1
                        if sub_data["directory_listing"]: result.directory_listing = 1
                        if sub_data["exposes_stack"]: result.exposes_stack = 1
                        if sub_data["has_login_form"]: result.has_login_form = 1
                        result.pages_crawled += 1
                        count += 1
                except Exception:
                    pass

    except requests.exceptions.SSLError:
        # Coba HTTP jika HTTPS gagal SSL
        try:
            http_url = url.replace("https://", "http://", 1)
            start = time.time()
            resp = requests.get(http_url, headers=HEADERS, timeout=TIMEOUT, allow_redirects=True)
            elapsed = (time.time() - start) * 1000
            result.status_code = resp.status_code
            result.final_url = resp.url
            result.is_https = 0
            result.response_time_ms = round(elapsed, 1)
            result.has_hsts = 0
            h = {k.lower(): v for k, v in resp.headers.items()}
            result.server_header = h.get("server", "")
            result.server_info_length = len(result.server_header)
            if "text/html" in h.get("content-type", ""):
                html_data = _analyze_html(resp.text, resp.url)
                for k, v in html_data.items():
                    setattr(result, k, v)
            url_data = _analyze_url(resp.url)
            for k, v in url_data.items():
                setattr(result, k, v)
        except Exception as e:
            result.error = str(e)
    except requests.exceptions.ConnectionError as e:
        result.error = f"Koneksi gagal: {str(e)[:120]}"
    except requests.exceptions.Timeout:
        result.error = "Timeout: server tidak merespons dalam 10 detik"
    except Exception as e:
        result.error = f"Error: {str(e)[:120]}"

    return result


def crawl_result_to_features(cr: CrawlResult) -> dict:
    """Ubah CrawlResult menjadi feature dict untuk ML pipeline."""
    weak_cookie = int(
        cr.cookies_without_secure > 0
        or cr.cookies_without_httponly > 0
        or cr.cookies_without_samesite > 0
    )
    return {
        "hasHttps": int(cr.is_https),
        "hasForm": int(cr.forms_count > 0),
        "formCount": cr.forms_count,
        "hasInputField": int(cr.inputs_count > 0),
        "hasPasswordField": int(cr.password_inputs > 0),
        "hasHiddenField": int(cr.hidden_inputs > 0),
        "hasLoginForm": cr.has_login_form,
        "hasQueryParam": cr.has_query_params,
        "paramCount": cr.query_param_count,
        "missingCsp": int(not cr.has_csp),
        "missingHsts": int(not cr.has_hsts),
        "missingXFrame": int(not cr.has_x_frame),
        "missingXContentType": int(not cr.has_x_content_type),
        "missingReferrerPolicy": int(not cr.has_referrer_policy),
        "hasServerHeader": int(bool(cr.server_header)),
        "hasPoweredByHeader": int(bool(cr.x_powered_by)),
        "serverInfoLength": cr.server_info_length,
        "weakCookie": weak_cookie,
        "cookiesWithoutSecure": cr.cookies_without_secure,
        "cookiesWithoutHttpOnly": cr.cookies_without_httponly,
        "hasAdminPath": cr.has_admin_path,
        "hasLoginPath": cr.has_login_path,
        "hasComment": int(cr.html_comments > 0),
        "hasInlineScript": int(cr.inline_scripts > 0),
        "inlineScriptCount": cr.inline_scripts,
        "hasEval": cr.has_eval,
        "hasDocumentWrite": cr.has_document_write,
        "hasInnerHtml": cr.has_inner_html,
        "hasOldCrypto": cr.has_old_crypto_ref,
        "directoryListing": cr.directory_listing,
        "openRedirectParam": cr.has_redirect_param,
        "exposeStack": cr.exposes_stack,
        "externalScripts": cr.external_scripts,
        "externalLinks": cr.external_links,
        "pathDepth": cr.path_depth,
        "pagesScanned": cr.pages_crawled,
        "responseTimeMs": cr.response_time_ms,
    }
