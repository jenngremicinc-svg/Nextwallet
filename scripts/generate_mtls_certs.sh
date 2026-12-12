#!/bin/bash

# Cloudflare mTLS Certificate Orchestrator (Pro Edition)
# Generates a Root CA and signs device-specific certificates for hardware-bound tunnels.
# Optimized for Cloudflare "Bring Your Own CA" (BYO CA) requirements.

# Configuration
ORG_NAME="${ORG_NAME:-JMG-REMIC-INC}"
CA_NAME="${CA_NAME:-JMG-REMIC-DEVICE-CA}"
CA_DAYS_VALID=3650
CLIENT_DAYS_VALID=365
OUTPUT_DIR="./mtls_certs"

# Color codes
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

mkdir -p "$OUTPUT_DIR"

# Ensure CA password is set or provided
if [ -z "$CA_KEY_PASS" ]; then
    echo -e "${YELLOW}Warning: CA_KEY_PASS not set. CA will be generated without a password.${NC}"
    PASS_ARG="-nodes"
    PASS_IN=""
else
    PASS_ARG="-aes256 -passout pass:$CA_KEY_PASS"
    PASS_IN="-passin pass:$CA_KEY_PASS"
fi

echo -e "${BLUE}--- Initializing Professional mTLS Orchestration ---${NC}"

# 1. Create Root CA (RSA 4096-bit for long-term root)
if [ ! -f "$OUTPUT_DIR/ca-cert.pem" ]; then
    echo -e "${YELLOW}[1/4] Generating Root CA (RSA 4096)...${NC}"
    openssl genrsa $PASS_ARG -out "$OUTPUT_DIR/ca-key.pem" 4096
    openssl req -new -x509 -key "$OUTPUT_DIR/ca-key.pem" $PASS_IN -out "$OUTPUT_DIR/ca-cert.pem" -days $CA_DAYS_VALID \
      -subj "/C=US/O=$ORG_NAME/CN=$CA_NAME" \
      -addext "basicConstraints=critical,CA:TRUE" \
      -addext "keyUsage=critical,keyCertSign,cRLSign"
    echo -e "${GREEN}✔ Root CA Created: $OUTPUT_DIR/ca-cert.pem${NC}"
else
    echo -e "${GREEN}✔ Root CA already exists.${NC}"
fi

# 2. Function to sign a device certificate (Using ECDSA P-384)
sign_device() {
    DEVICE_ID=$1
    echo -e "${YELLOW}[2/4] Provisioning Node: $DEVICE_ID (ECDSA P-384)...${NC}"
    
    # Generate device private key (ECDSA is faster and more secure for edge/IoT)
    openssl ecparam -genkey -name secp384r1 -out "$OUTPUT_DIR/$DEVICE_ID-key.pem"
    
    # Generate CSR with SAN
    openssl req -new -key "$OUTPUT_DIR/$DEVICE_ID-key.pem" -out "$OUTPUT_DIR/$DEVICE_ID.csr" \
      -subj "/C=US/O=$ORG_NAME/CN=$DEVICE_ID"

    # Create Extension File for SAN and Client Auth
    cat > "$OUTPUT_DIR/$DEVICE_ID.ext" <<EOF
authorityKeyIdentifier=keyid,issuer
basicConstraints=CA:FALSE
keyUsage = critical, digitalSignature, keyEncipherment
extendedKeyUsage = clientAuth
subjectAltName = DNS:$DEVICE_ID, DNS:*.node.$ORG_NAME.local
EOF

    # Sign with Root CA
    openssl x509 -req -in "$OUTPUT_DIR/$DEVICE_ID.csr" -CA "$OUTPUT_DIR/ca-cert.pem" \
      -CAkey "$OUTPUT_DIR/ca-key.pem" $PASS_IN -CAcreateserial \
      -out "$OUTPUT_DIR/$DEVICE_ID-cert.pem" -days $CLIENT_DAYS_VALID \
      -extfile "$OUTPUT_DIR/$DEVICE_ID.ext" -sha384
    
    echo -e "${GREEN}✔ Node Certificate Signed: $OUTPUT_DIR/$DEVICE_ID-cert.pem${NC}"
}

# 3. Cloudflare Upload Helper
upload_ca() {
    if [ -z "$ZONE_ID" ] || [ -z "$CF_API_TOKEN" ]; then
        echo -e "${RED}Error: ZONE_ID and CF_API_TOKEN must be set for auto-upload.${NC}"
        return 1
    fi
    
    echo -e "${YELLOW}[3/4] Uploading CA to Cloudflare...${NC}"
    CA_CONTENT=$(cat "$OUTPUT_DIR/ca-cert.pem" | awk '{printf "%s\\n", $0}')
    
    RESPONSE=$(curl -s -X POST "https://api.cloudflare.com/client/v4/zones/$ZONE_ID/client_certificates" \
      -H "Authorization: Bearer $CF_API_TOKEN" \
      -H "Content-Type: application/json" \
      --data "{\"certificate\": \"$CA_CONTENT\"}")
      
    if echo "$RESPONSE" | grep -q '"success":true'; then
        echo -e "${GREEN}✔ CA successfully uploaded to Cloudflare!${NC}"
    else
        echo -e "${RED}✘ Upload failed: $RESPONSE${NC}"
    fi
}

# Execution
if [ "$1" == "--upload" ]; then
    upload_ca
elif [ $# -eq 0 ]; then
    echo -e "${BLUE}Usage:${NC}"
    echo -e "  $0 <node_id_1> <node_id_2>  # Generate node certs"
    echo -e "  $0 --upload                 # Upload existing CA to Cloudflare"
    echo -e "\n${YELLOW}Requirements:${NC}"
    echo -e "  Set CA_KEY_PASS (optional but recommended)"
    echo -e "  Set ZONE_ID and CF_API_TOKEN for --upload"
else
    for device in "$@"; do
        sign_device "$device"
    done
fi

echo -e "\n${BLUE}--- Security Architecture Summary ---${NC}"
echo -e "${NC}Root CA: ${GREEN}RSA 4096${NC}"
echo -e "${NC}Node Certs: ${GREEN}ECDSA P-384${NC} (Higher performance for hardware handshakes)"
echo -e "${NC}Extensions: ${GREEN}SAN, ClientAuth, KeyUsage${NC} (Strict enforcement)"
