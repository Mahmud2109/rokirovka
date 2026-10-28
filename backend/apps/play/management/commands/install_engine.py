import hashlib
import io
import json
import platform
import tarfile
import zipfile

import requests
from django.conf import settings
from django.core.management.base import BaseCommand, CommandError


class Command(BaseCommand):
    help = "Install the official Stockfish release, verify its published SHA-256 and preserve license/source records."

    def add_arguments(self, parser):
        parser.add_argument("--release", default="sf_19")

    def handle(self, *args, **options):
        version = options["release"]
        release = requests.get(
            f"https://api.github.com/repos/official-stockfish/Stockfish/releases/tags/{version}", timeout=30
        )
        release.raise_for_status()
        family = {"Windows": "windows", "Linux": "ubuntu", "Darwin": "macos"}.get(platform.system())
        if not family:
            raise CommandError("Set STOCKFISH_PATH to a verified engine binary on this operating system.")
        assets = [
            a
            for a in release.json()["assets"]
            if family in a["name"]
            and "x86-64" in a["name"]
            and ("universal" in a["name"] or "avx2" in a["name"])
        ]
        if not assets:
            raise CommandError("No matching official binary. Set STOCKFISH_PATH explicitly.")
        asset = sorted(assets, key=lambda a: "universal" not in a["name"])[0]
        digest = asset.get("digest", "")
        if not digest.startswith("sha256:"):
            raise CommandError("The release does not supply a SHA-256 digest; installation stopped.")
        self.stdout.write(f"Downloading {asset['name']} ({asset['size'] // 1024 // 1024} MiB)…")
        response = requests.get(asset["browser_download_url"], timeout=(30, 180))
        response.raise_for_status()
        if hashlib.sha256(response.content).hexdigest() != digest.split(":")[1]:
            raise CommandError("Release checksum mismatch; binary was not installed.")
        destination = (settings.BASE_DIR / "engines" / version).resolve()
        destination.mkdir(parents=True, exist_ok=True)
        if asset["name"].endswith(".zip"):
            with zipfile.ZipFile(io.BytesIO(response.content)) as archive:
                for entry in archive.infolist():
                    target = (destination / entry.filename).resolve()
                    if not target.is_relative_to(destination):
                        raise CommandError("Unsafe archive path.")
                    if entry.is_dir():
                        target.mkdir(parents=True, exist_ok=True)
                    else:
                        target.parent.mkdir(parents=True, exist_ok=True)
                        target.write_bytes(archive.read(entry))
        else:
            with tarfile.open(fileobj=io.BytesIO(response.content), mode="r:*") as archive:
                archive.extractall(destination, filter="data")
        manifest = {
            "version": version,
            "asset": asset["name"],
            "sha256": digest.split(":")[1],
            "download_url": asset["browser_download_url"],
            "source_url": f"https://github.com/official-stockfish/Stockfish/tree/{version}",
            "license": "GPL-3.0",
        }
        (destination / "installation.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
        self.stdout.write(self.style.SUCCESS(f"Verified Stockfish installed at {destination}"))
