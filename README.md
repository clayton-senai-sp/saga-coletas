# SAGA Coletas — SENAI Alumínio

Aplicação web estática (HTML, CSS, JavaScript) com autenticação Google pelo Firebase Authentication e persistência no Cloud Firestore. Primeira pesquisa: Makko / AutoInject APS / Ferplast. Inclui modelo geral para pesquisas futuras. Não há dados fictícios nem respostas locais que sejam confundidas com registros reais.

## 1. Criar o projeto Firebase (uma única vez)

1. Acesse https://console.firebase.google.com/ e crie um projeto dedicado, por exemplo **saga-coletas-senai** (o ID global pode ser diferente). Não é necessário habilitar Analytics.
2. Em **Authentication > Sign-in method**, ative Google, selecione o e-mail de suporte e salve.
3. Em **Firestore Database**, crie o banco em modo de produção na região apropriada para a instituição. Defina a região antes de confirmar; consulte o responsável institucional e evite enviar dados comerciais sensíveis.
4. Em configurações do projeto, adicione um aplicativo Web. Copie exclusivamente o objeto de configuração pública do SDK JavaScript (apiKey, authDomain, projectId, storageBucket, messagingSenderId e appId) e substitua os campos em `public/firebase-config.js`. **Não coloque chaves de serviço, tokens ou credenciais privadas no repositório.**
5. Em Firestore > Rules, substitua as regras iniciais pelo conteúdo integral de `firestore.rules` e publique. Nunca use regras que liberem leitura/gravação universal.
6. Em Authentication > Settings > Authorized domains, adicione **clayton-senai-sp.github.io** (sem https:// ou caminho). Adicione localhost apenas se precisar de teste local.

## 2. GitHub Pages

1. Crie um repositório público vazio chamado, por exemplo, `saga-coletas`, na conta GitHub.
2. Envie todo o conteúdo deste diretório à branch main, inclusive `.github/workflows/pages.yml`.
3. Settings > Pages > Build and deployment > Source: GitHub Actions. O workflow incluído publica somente `public/`.
4. Abra o endereço que o GitHub informa. Se o nome acima for usado: https://clayton-senai-sp.github.io/saga-coletas/
5. Teste o botão Google. Na primeira entrada, o sistema exibe o seu código UID na tela inicial. Copie esse UID.

## 3. Habilitar professor administrador

No Firebase Console, Firestore Data, crie a coleção `admins` com um documento cujo **ID é exatamente o UID** do professor autenticado. Acrescente um campo descritivo `role` (string) com valor `professor`. O documento e seu ID são suficientes; as regras impedem que o navegador crie administradores. Recarregue a aplicação.

No painel, use **Criar pesquisa Ferplast** para configurar a primeira coleta. Se tiver, inclua o link HTTPS do pitch. Copie o link do formulário e envie à empresa. O professor pode encerrar/reabrir a coleta e exportar CSV.

## 4. Autorização dos integrantes

O aluno entra com Google, copia seu UID e o envia ao professor. No painel da coleta, o professor cadastra esse UID em “Equipe autorizada” e compartilha o link dos resultados. O aluno pode consultar/exportar **somente aquela coleta**; não pode criar, fechar, autorizar outras pessoas ou listar todas as coletas. O professor pode revogar a autorização. Uma exportação já realizada não pode ser revogada: orientar a equipe sobre confidencialidade.

Respondentes com o link autenticam-se e submetem uma resposta por UID/coleta. Podem consultar apenas o comprovante de sua própria resposta; não têm acesso à lista de respostas. O nome é opcional, o e-mail não é armazenado nas respostas, apenas no sistema de autenticação do Firebase; o UID é o ID do documento. Nenhuma resposta é gravada sem autorização expressa. Não há upload de documentos sensíveis. O link não é secreto nem constitui autorização de acesso aos resultados.

## 5. Verificação antes do envio real

- Testar com três contas Google distintas: professor administrador, aluno autorizado na coleta A e respondente comum.
- Criar uma pesquisa de teste, sem conteúdo comercial real. Confirmar que o professor pode criar, fechar, reabrir e exportar.
- Autorizar o aluno na coleta A, confirmar que ele vê somente A e não B. Revogar e repetir o teste. Confirmar que não concede acesso para si.
- Confirmar que respondente não lista respostas, não acessa dados de outra conta e não cria coleta.
- Enviar um formulário: confirmar documento em `surveys/{id}/responses/{uid}`, data do servidor, permanência após recarregar, segunda submissão bloqueada e bloqueio após encerramento.
- Testar acesso negado diretamente pelas regras (não apenas pela interface), usando Firebase Emulator Suite ou o Rules Playground. As regras incluídas precisam ser efetivamente publicadas no projeto.
- Conferir exportação CSV e privacidade. Nunca compartilhar planilhas identificáveis com a empresa sem autorização. Definir prazo de retenção, procedimento de exclusão por solicitação e responsáveis pelo tratamento dos dados com a instituição. O Console permite administração autorizada dos registros, respeitando a política aprovada.
- Só então criar a coleta real e enviar seu link.

## Estrutura

- `public/`: aplicação web entregue ao navegador.
- `firestore.rules`: regras de autorização e validação do banco.
- `.github/workflows/pages.yml`: publicação automática no GitHub Pages.
- `firebase.json`: opcional para uso com CLI e emuladores.
- `surveys/{id}`: metadados da coleta; `responses/{uid}`: respostas e timestamp; `reviewers/{uid}`: autorização por coleta; `admins/{uid}`: administradores globais.

A configuração do Firebase não foi preenchida; portanto a tela inicial sinaliza essa pendência, sem simular login ou gravação. A integração real precisa ser validada depois da criação do projeto e publicação das regras.
