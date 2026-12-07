# DNS do portfólio

Módulo mínimo para apontar um domínio da Route 53 para a Vercel. O Patrick já usa Terraform na AWS; este módulo não sobe os servidores das campanhas, só o DNS deste site.

O domínio ainda não foi definido: `domain` e `zone_id` ficam vazios (`TODO: [PREENCHER]`). Com os dois vazios, nenhum recurso é criado.

Quando houver domínio:

1. Preencha `domain` e `zone_id`.
2. `terraform init` e `terraform plan` numa conta AWS com permissão de Route 53.
3. Confira o apex (`A` `76.76.21.21`) e o `www` (`CNAME` `cname.vercel-dns.com`), que são os alvos públicos da Vercel.
4. No projeto da Vercel, adicione o mesmo domínio.

Não rode `terraform apply` enquanto o domínio for placeholder.
