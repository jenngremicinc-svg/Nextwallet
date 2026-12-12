# Create a GCS bucket with Bucket Lock enabled for compliance
resource "google_storage_bucket" "audit_vault" {
  name          = "jmg-remic-compliance-vault"
  location      = "US"
  force_destroy = false

  retention_policy {
    is_locked        = true
    retention_period = 220752000 # 7 years in seconds
  }
}

# Create a Log Sink to route logs to the vault
resource "google_logging_project_sink" "compliance_sink" {
  name        = "compliance-anchor-sink"
  destination = "storage.googleapis.com/${google_storage_bucket.audit_vault.name}"
  filter      = "jsonPayload.type = \"COMPLIANCE_ANCHOR\""
  
  # Ensures sink is non-deletable via Terraform
  deletion_policy = "PREVENT"
}
