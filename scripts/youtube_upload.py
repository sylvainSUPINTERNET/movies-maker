"""Upload a video to YouTube with the Data API v3 (OAuth, no Google SDK needed).

Usage:
    python scripts/youtube_upload.py <video.mp4> <meta.json> [--privacy private|unlisted|public]

meta.json: {"title": "...", "description": "...", "tags": ["..."], "categoryId": "25"}

Needs agent-loop-svc/client_secret.json (OAuth client, type "Desktop app").
The first run opens a Google consent page in the browser; the refresh token is then
cached in agent-loop-svc/youtube_token.json so later runs are fully automatic.

Note: while the Google Cloud project has not passed YouTube's API audit, uploads are
forced to private by YouTube whatever --privacy says.
"""

import argparse
import base64
import hashlib
import http.server
import json
import os
import secrets
import sys
import threading
import urllib.parse
import webbrowser
from pathlib import Path

import httpx

ROOT = Path(__file__).resolve().parent.parent
SECRETS_DIR = ROOT / "agent-loop-svc"
CLIENT_FILE = SECRETS_DIR / "client_secret.json"
TOKEN_FILE = SECRETS_DIR / "youtube_token.json"
SCOPE = "https://www.googleapis.com/auth/youtube.upload"
UPLOAD_URL = "https://www.googleapis.com/upload/youtube/v3/videos"


def load_client() -> dict:
    if not CLIENT_FILE.exists():
        sys.exit(f"Missing {CLIENT_FILE}")
    data = json.loads(CLIENT_FILE.read_text(encoding="utf-8"))
    return data.get("installed") or data.get("web") or data


def consent(client: dict) -> dict:
    """Loopback OAuth flow with PKCE: opens the browser, catches the code locally."""
    verifier = secrets.token_urlsafe(64)
    challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()
    state = secrets.token_urlsafe(16)
    result: dict = {}

    class Handler(http.server.BaseHTTPRequestHandler):
        def do_GET(self):  # noqa: N802
            q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
            result.update({k: v[0] for k, v in q.items()})
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.end_headers()
            self.wfile.write("Autorisation reçue, tu peux fermer cet onglet.".encode())

        def log_message(self, *args):
            pass

    server = http.server.HTTPServer(("127.0.0.1", 0), Handler)
    redirect = f"http://127.0.0.1:{server.server_port}"
    url = client["auth_uri"] + "?" + urllib.parse.urlencode({
        "client_id": client["client_id"],
        "redirect_uri": redirect,
        "response_type": "code",
        "scope": SCOPE,
        "access_type": "offline",
        "prompt": "consent",
        "state": state,
        "code_challenge": challenge,
        "code_challenge_method": "S256",
    })
    print("Ouvre cette page pour autoriser l'upload :\n" + url, flush=True)
    webbrowser.open(url)
    t = threading.Thread(target=server.handle_request)
    t.start()
    t.join(timeout=300)
    server.server_close()
    if result.get("state") != state or "code" not in result:
        sys.exit(f"Autorisation échouée: {result.get('error', 'pas de réponse')}")

    r = httpx.post(client["token_uri"], data={
        "code": result["code"],
        "client_id": client["client_id"],
        "client_secret": client.get("client_secret", ""),
        "redirect_uri": redirect,
        "grant_type": "authorization_code",
        "code_verifier": verifier,
    })
    r.raise_for_status()
    tok = r.json()
    TOKEN_FILE.write_text(json.dumps({"refresh_token": tok["refresh_token"]}), encoding="utf-8")
    return tok


def access_token(client: dict) -> str:
    if TOKEN_FILE.exists():
        refresh = json.loads(TOKEN_FILE.read_text(encoding="utf-8"))["refresh_token"]
        r = httpx.post(client["token_uri"], data={
            "client_id": client["client_id"],
            "client_secret": client.get("client_secret", ""),
            "refresh_token": refresh,
            "grant_type": "refresh_token",
        })
        if r.status_code == 200:
            return r.json()["access_token"]
        print("Refresh token invalide, nouvelle autorisation nécessaire.", flush=True)
    return consent(client)["access_token"]


def upload(video: Path, meta: dict, privacy: str) -> tuple[str, str | None]:
    client = load_client()
    token = access_token(client)
    body = {
        "snippet": {
            "title": meta["title"][:100],
            "description": meta.get("description", ""),
            "tags": meta.get("tags", []),
            "categoryId": meta.get("categoryId", "25"),
            "defaultLanguage": "fr",
            "defaultAudioLanguage": "fr",
        },
        "status": {"privacyStatus": privacy, "selfDeclaredMadeForKids": False},
    }
    size = video.stat().st_size
    with httpx.Client(timeout=600) as http:
        r = http.post(
            UPLOAD_URL,
            params={"uploadType": "resumable", "part": "snippet,status"},
            headers={
                "Authorization": f"Bearer {token}",
                "X-Upload-Content-Type": "video/mp4",
                "X-Upload-Content-Length": str(size),
            },
            json=body,
        )
        if r.status_code != 200:
            sys.exit(f"Init upload {r.status_code}: {r.text[:400]}")
        session = r.headers["Location"]
        with video.open("rb") as f:
            r = http.put(session, headers={"Authorization": f"Bearer {token}", "Content-Type": "video/mp4"}, content=f.read())
        if r.status_code not in (200, 201):
            sys.exit(f"Upload {r.status_code}: {r.text[:400]}")
        data = r.json()
    return data["id"], data.get("status", {}).get("privacyStatus")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("meta")
    ap.add_argument("--privacy", default="private", choices=["private", "unlisted", "public"])
    args = ap.parse_args()
    meta = json.loads(Path(args.meta).read_text(encoding="utf-8"))
    vid, status = upload(Path(args.video), meta, args.privacy)
    print(f"OK https://youtube.com/shorts/{vid} (statut: {status})", flush=True)


if __name__ == "__main__":
    main()
