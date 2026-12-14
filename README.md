# Nova Era — site inicial

Site estático inicial para o servidor Nova Era (Minecraft Java 1.20.1), com identidade visual preta e dourada.

## Estrutura
- `index.html`: página inicial e seções do servidor.
- `styles.css`: identidade visual, responsividade, portal cenográfico e animações.
- `app.js`: partículas, menu mobile, cópia do IP e pontos de integração.

## Personalização
Edite o objeto `CONFIG` no início de `app.js`:
- `serverIp`: IP real do servidor.
- `discordUrl`: convite real do Discord.
- `storeUrl`: endereço da loja CraftingStore.
- `serverStatus`: texto de status.

Produtos, preços e eventos são exemplos. Não há checkout ou processamento de pagamentos implementado no site.

## Hospedagem gratuita com Cloudflare Pages
1. Abra **Workers & Pages → Create → Pages → Connect to Git**.
2. Selecione este repositório.
3. Use **Framework preset: None**, comando de build vazio e diretório de saída `/` ou `.`.
4. Publique. A Cloudflare fornecerá um endereço `*.pages.dev`, sujeito aos limites do plano.

## Loja
Crie a loja na CraftingStore, configure produtos, pagamentos e o plugin de entrega compatível com Paper 1.20.1. Depois atualize `storeUrl` em `app.js`. Os botões abrem a loja externa; checkout embutido depende dos recursos oficiais da plataforma.

## Observações
- Processadores de pagamento podem cobrar taxas por transação.
- Não solicite nem armazene senhas de contas Minecraft.
- Confira as regras de monetização comercial do Minecraft antes de vender produtos ou vantagens.
