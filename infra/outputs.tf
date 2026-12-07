output "apex" {
  value       = one(aws_route53_record.apex[*].fqdn)
  description = "Registro A criado para o domínio, quando domain e zone_id estão preenchidos."
}
