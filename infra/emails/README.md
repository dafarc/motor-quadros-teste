# E-mails de entrada

O Supabase envia estes e-mails, e o modelo de cada um fica no painel dele. Estes arquivos são a cópia de referência: mudou aqui, cole de novo lá.

Onde colar: painel do Supabase → Authentication → Emails → Templates.

| Arquivo | Modelo no Supabase | Assunto |
| --- | --- | --- |
| `codigo-de-acesso.html` | Magic link or OTP | `Seu código de acesso ao Motor de quadros` |
| `definir-senha.html` | Reset password | `Defina sua senha do Motor de quadros` |

- `{{ .Token }}` é o código e `{{ .ConfirmationURL }}` é o link do botão. Não apague nenhum dos dois: a tela de entrada pede o código, e o modelo padrão do Supabase traz só o link.
- O código e o botão são o mesmo pedido: usar um invalida o outro.
- O botão só funciona no navegador em que a pessoa fez o pedido (fluxo PKCE). O código funciona em qualquer aparelho.
- "1 hora" é o prazo padrão do Supabase. Se ele mudar no painel (Authentication → Providers → Email), mude o texto aqui e na tela de entrada.
- As cores são as de `apps/web/app/globals.css`. As fontes do sistema não carregam em e-mail na maioria dos leitores, então cada uma tem uma substituta parecida.
- Os outros modelos (confirmação de cadastro, convite, troca de e-mail) não são usados: o cadastro é feito pelo gestor, sem e-mail automático.
