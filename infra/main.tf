terraform {
  required_version = ">= 1.5.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region                      = var.aws_region
  skip_credentials_validation = var.domain == "" || var.zone_id == ""
  skip_requesting_account_id  = var.domain == "" || var.zone_id == ""
  skip_metadata_api_check     = true
  access_key                  = var.domain == "" || var.zone_id == "" ? "placeholder" : null
  secret_key                  = var.domain == "" || var.zone_id == "" ? "placeholder" : null
}

resource "aws_route53_record" "apex" {
  count   = var.domain != "" && var.zone_id != "" ? 1 : 0
  zone_id = var.zone_id
  name    = var.domain
  type    = "A"
  ttl     = 300
  records = ["76.76.21.21"]
}

resource "aws_route53_record" "www" {
  count   = var.domain != "" && var.zone_id != "" ? 1 : 0
  zone_id = var.zone_id
  name    = "www.${var.domain}"
  type    = "CNAME"
  ttl     = 300
  records = ["cname.vercel-dns.com"]
}
