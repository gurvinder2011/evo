import sys
from urllib.parse import urlparse

import segno

if len(sys.argv) != 3 or urlparse(sys.argv[1]).scheme != "https" or urlparse(sys.argv[1]).hostname != "wa.me":
    raise SystemExit("Usage: python3 scripts/generate-whatsapp-qr.py https://wa.me/... assets/whatsapp-qr.png")

segno.make(sys.argv[1], error="m").save(sys.argv[2], scale=12, border=4)
