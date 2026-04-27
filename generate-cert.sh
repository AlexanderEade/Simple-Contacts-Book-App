#!/usr/bin/env bash
# generate-cert.sh
# Generates a self-signed TLS certificate and combines it into server.pem.
# Usage: bash generate-cert.sh

set -euo pipefail

openssl req -x509 -newkey rsa:4096 -days 365 -nodes \
  -keyout /tmp/key.pem \
  -out /tmp/cert.pem \
  -subj "/C=US/ST=State/L=City/O=SimpleContactsBook/CN=localhost"

cat /tmp/key.pem /tmp/cert.pem > server.pem

echo "server.pem created successfully."
