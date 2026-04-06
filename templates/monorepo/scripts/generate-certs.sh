#!/usr/bin/env bash
# Generate local development certificates for app.ogov.me
# Requires mkcert: brew install mkcert && mkcert -install
#
# The app.ogov.me domain resolves to 127.0.0.1, allowing HTTPS local
# development that mirrors the production PSP routing (app.ogintegration.us).

set -euo pipefail

CERT_DIR="$(cd "$(dirname "$0")/.." && pwd)/certs"
DOMAIN="app.ogov.me"

mkdir -p "$CERT_DIR"

if ! command -v mkcert &> /dev/null; then
  echo "Error: mkcert is required but not installed."
  echo ""
  echo "Install with:"
  echo "  brew install mkcert"
  echo "  mkcert -install"
  exit 1
fi

echo "Generating certificates for ${DOMAIN}..."
mkcert \
  -key-file "${CERT_DIR}/${DOMAIN}-key.pem" \
  -cert-file "${CERT_DIR}/${DOMAIN}.pem" \
  "${DOMAIN}"

echo ""
echo "Certificates generated in ${CERT_DIR}/"
echo "  ${DOMAIN}.pem"
echo "  ${DOMAIN}-key.pem"
