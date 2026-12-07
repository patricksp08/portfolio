variable "domain" {
  type        = string
  default     = ""
  description = "TODO: [PREENCHER] domínio do portfólio. Vazio não cria registros."
}

variable "zone_id" {
  type        = string
  default     = ""
  description = "TODO: [PREENCHER] ID da hosted zone na Route 53."
}

variable "aws_region" {
  type        = string
  default     = "us-east-1"
  description = "Região do provider. DNS da Route 53 é global; a região só inicializa o provider."
}
