# Power Apps Canvas + MCP Lab para Agentes

Este documento registra o experimento feito localmente para validar um fluxo de agentes com Power Apps Canvas, PAC CLI, Canvas Authoring MCP, Codex e um app de teste. Ele serve como exemplo para montar um repositório interno de agentes sem expor dados reais de tenant, ambiente, usuário ou aplicativo.

> Importante: use este roteiro primeiro em ambiente sandbox/dev. Não coloque tenant GUID, environment ID, app ID, URLs reais de Dataverse, e-mails reais, IPs ou tokens em arquivos versionados.

## Objetivo

Criar um app Canvas simples a partir de um `.msapp` em branco, conectar o Power Apps Studio ao Canvas Authoring MCP, editar o app por YAML e validar que um agente consegue:

- sincronizar a app aberta no Studio;
- alterar telas via arquivos `.pa.yaml`;
- criar navegação entre telas;
- aplicar responsividade básica;
- compilar e validar as alterações pelo MCP.

## Ferramentas Usadas

- Power Apps Studio aberto no navegador.
- PAC CLI autenticado.
- Node.js.
- .NET 10.
- `dnx`.
- Canvas Authoring MCP:

```powershell
dnx Microsoft.PowerApps.CanvasAuthoring.McpServer --yes --prerelease
```

- Codex com plugin/skill de Canvas Apps.

## Contrato Operacional para Agentes

Este é o contrato que Codex, Claude Code, Cursor ou Copilot devem seguir ao editar um Canvas App via MCP.

### Sequência Obrigatória

1. Confirmar que o maker abriu o app no Power Apps Studio.
2. Confirmar que a coautoria está ativada.
3. Confirmar que a aba do Studio continuará aberta durante todo o trabalho.
4. Iniciar ou usar o MCP `canvas-authoring`.
5. Chamar `connect` com placeholders fornecidos fora do repo.
6. Chamar `sync_canvas` para baixar o estado atual.
7. Ler os arquivos `.pa.yaml` sincronizados.
8. Antes de criar ou alterar propriedades de controle, chamar `describe_control`.
9. Editar apenas os arquivos necessários.
10. Chamar `compile_canvas`.
11. Corrigir todos os erros.
12. Repetir `compile_canvas` até passar.
13. Informar ao maker o que testar visualmente no Studio.

### Ferramentas MCP Usadas Neste Lab

| Ferramenta | Uso |
| --- | --- |
| `connect` | Conecta o MCP ao app aberto no Power Apps Studio. |
| `sync_canvas` | Baixa o YAML atual da sessão de coautoria para a pasta local. |
| `describe_control` | Descobre propriedades válidas de controles, enums, variantes e palavras-chave de criação. |
| `compile_canvas` | Valida e aplica os YAMLs pela API de authoring do Power Apps. |

Ferramentas úteis para evolução:

| Ferramenta | Uso |
| --- | --- |
| `list_controls` | Lista controles disponíveis para consulta com `describe_control`. |
| `list_data_sources` | Lista fontes de dados disponíveis, quando o app já possui conexões. |
| `get_data_source_schema` | Obtém schema de uma fonte de dados conectada. |
| `list_apis` | Lista conectores/APIs disponíveis para uso pelo agente. |
| `describe_api` | Detalha uma API/conector antes de uso. |

Regra importante: `compile_canvas` valida fórmulas e schema, mas não garante qualidade visual. O agente ainda deve revisar responsividade, contraste, textos cortados, botões fora da tela e navegação.

### Exemplo de Configuração MCP

O plugin `canvas-apps` usa esta configuração:

```json
{
  "mcpServers": {
    "canvas-authoring": {
      "command": "dnx",
      "args": [
        "Microsoft.PowerApps.CanvasAuthoring.McpServer",
        "--yes",
        "--prerelease"
      ]
    }
  }
}
```

Para Codex, o mesmo servidor pode ser registrado globalmente:

```powershell
codex mcp add canvas-authoring -- dnx Microsoft.PowerApps.CanvasAuthoring.McpServer --yes --prerelease
codex mcp list
```

Para Cursor, o equivalente pode ficar em `.cursor/mcp.json` no projeto ou na configuração global do usuário:

```json
{
  "mcpServers": {
    "canvas-authoring": {
      "command": "dnx",
      "args": [
        "Microsoft.PowerApps.CanvasAuthoring.McpServer",
        "--yes",
        "--prerelease"
      ]
    }
  }
}
```

Para Claude Code, usar o plugin do diretório ou marketplace interno:

```powershell
claude --plugin-dir .\plugins\canvas-apps
```

Para GitHub Copilot/VS Code, usar o formato de Agent Plugin/Open Plugin do repo e garantir que o plugin `canvas-apps` esteja instalado ou disponível no marketplace interno.

### Matriz por Host

| Host | Como preparar | Como o agente deve operar |
| --- | --- | --- |
| Codex | Instalar o plugin `canvas-apps` e registrar `canvas-authoring` com `codex mcp add`. | Usar a skill de Canvas, conectar no Studio, chamar `sync_canvas`, editar YAML e chamar `compile_canvas`. |
| Claude Code | Rodar com `claude --plugin-dir .\plugins\canvas-apps` ou instalar via marketplace interno. | Usar `/configure-canvas-mcp`, depois a skill de Canvas para edição, validação e correção. |
| Cursor | Criar regras em `.cursor/rules/*.mdc` e registrar MCP em `.cursor/mcp.json`. | Seguir as regras persistentes: sincronizar, descrever controles, editar, compilar e corrigir. |
| GitHub Copilot/VS Code | Disponibilizar o plugin `canvas-apps` como Agent Plugin/Open Plugin. | Usar o MCP registrado pelo plugin e aplicar o mesmo fluxo `connect` -> `sync_canvas` -> `describe_control` -> `compile_canvas`. |

Para todos os hosts, o comportamento esperado é o mesmo. A diferença é apenas como o plugin, a skill e o MCP são registrados.

### Inputs que o Agente Pode Receber

Esses valores podem ser informados pelo operador durante a sessão, mas não devem ser gravados no repo:

```text
POWER_PLATFORM_ENVIRONMENT_ID=<environment-guid>
POWER_APPS_APP_ID=<app-guid-or-provider-path>
POWER_APPS_STUDIO_URL=<studio-edit-url>
POWER_APPS_LOGIN_HINT=<maker@contoso.com>
LOCAL_CANVAS_WORKDIR=<absolute-local-path>
```

### Chamada Conceitual do MCP

Em hosts com suporte MCP nativo, o agente deve chamar as ferramentas diretamente. Este pseudofluxo é o comportamento esperado:

```text
connect(
  environment_id = <POWER_PLATFORM_ENVIRONMENT_ID>,
  app_id = <POWER_APPS_APP_ID>,
  category = "prod",
  login_hint = <POWER_APPS_LOGIN_HINT>
)

sync_canvas(
  directoryPath = <LOCAL_CANVAS_WORKDIR>
)

describe_control(
  controlName = "Label"
)

describe_control(
  controlName = "Button"
)

compile_canvas(
  directoryPath = <LOCAL_CANVAS_WORKDIR>
)
```

No nosso laboratório, quando a superfície nativa do host não expôs as ferramentas MCP diretamente, foi usado um script Node.js temporário falando JSON-RPC com o processo `dnx`. Isso foi apenas uma ponte de execução local. Para agentes internos, o caminho preferido é sempre usar o MCP nativo do host.

### Regras de Edição para Agentes

- Nunca editar antes de `sync_canvas`.
- Nunca finalizar sem `compile_canvas` limpo.
- Não inventar propriedades de controle; usar `describe_control`.
- Não inventar enum; copiar exatamente o nome retornado por `describe_control`.
- Não repetir nome de controle em telas diferentes.
- Evitar mexer em `_EditorState.pa.yaml`, exceto quando o fluxo exigir registrar telas novas e isso estiver claro no plano.
- Não colocar navegação em `App.OnStart`.
- Evitar fórmulas fixas como `Width: =790` para layouts corporativos.
- Preferir padrões responsivos com `Parent.Width`, `Parent.Height`, `Self.X`, `Self.Y`, `Min`, `Max` e `If`.
- Usar placeholders para qualquer dado sensível.

### Critérios de Pronto

Um agente só deve dizer que terminou quando:

- `sync_canvas` foi executado no início;
- todas as telas alteradas foram revisadas;
- a navegação solicitada está ligada em `OnSelect`;
- a responsividade mínima foi aplicada;
- `compile_canvas` passou;
- o maker recebeu instruções claras do que clicar/testar no Studio.

## Arquitetura do Fluxo

1. O app Canvas fica aberto no Power Apps Studio.
2. A coautoria precisa estar ativa no Studio.
3. O MCP conecta no app aberto usando o contexto de authoring.
4. O agente chama `sync_canvas` para baixar os YAMLs atuais.
5. O agente edita `App.pa.yaml`, `Screen1.pa.yaml`, `Screen2.pa.yaml` etc.
6. O agente chama `compile_canvas`.
7. O Studio recebe a versão compilada e o maker salva/publica quando estiver pronto.

## Estrutura Local de Trabalho

Exemplo usado:

```text
work/
  canvas-test/
    blank.msapp
    src/
    teste-agentes-tarefas.msapp
  canvas-mcp-sync/
    App.pa.yaml
    Screen1.pa.yaml
    Screen2.pa.yaml
    _EditorState.pa.yaml
```

## Passo a Passo Executado

### 1. Preparar o `.msapp`

Partimos de um zip contendo um `.msapp` em branco. O pacote foi extraído para uma pasta temporária e o `.msapp` interno foi copiado para a área de trabalho.

### 2. Desempacotar com PAC

```powershell
pac canvas unpack `
  --msapp .\work\canvas-test\blank.msapp `
  --sources .\work\canvas-test\src `
  --layout SourceCode `
  --overwrite
```

### 3. Corrigir erro de YAML/Power Fx

Erro encontrado:

```text
error PA1001 : An error occurred while parsing PaYaml.
Reason: While scanning a plain scalar value, found invalid mapping.
```

Causa: uma fórmula de texto continha `:` e estava escrita como escalar YAML simples.

Correção aplicada: envolver a fórmula em aspas simples quando o texto contém dois-pontos.

```yaml
Text: '="Proximo passo: importar este .msapp, abrir no Power Apps Studio, ativar coautoria e conectar o Canvas Authoring MCP."'
```

### 4. Reempacotar o app

```powershell
pac canvas pack `
  --sources .\work\canvas-test\src `
  --msapp .\work\canvas-test\teste-agentes-tarefas.msapp `
  --layout SourceCode `
  --overwrite
```

### 5. Importar no Power Apps Studio

No Power Apps:

1. Abrir `make.powerapps.com`.
2. Selecionar o ambiente sandbox/dev.
3. Importar app a partir de arquivo.
4. Abrir o app no Studio.
5. Ativar coautoria.
6. Manter a aba aberta durante o trabalho do MCP.

### 6. Conectar o Canvas Authoring MCP

O MCP foi iniciado via `dnx` e conectado ao app aberto no Studio. Em um repositório interno, os agentes devem receber apenas placeholders:

```text
environment_id: <POWER_PLATFORM_ENVIRONMENT_ID>
app_id: <POWER_APPS_APP_ID>
login_hint: <maker@contoso.com>
```

Nunca versionar valores reais.

### 7. Sincronizar o app aberto

O agente chamou `sync_canvas` para baixar os YAMLs do app aberto para a pasta local.

Resultado esperado:

```text
Synced file(s) to <local-working-directory>
```

### 8. Criar duas telas

Foram criadas duas telas:

- `Screen1`: tela inicial com header, resumo, cards de status e botão `Abrir detalhes`.
- `Screen2`: tela de detalhes/checklist com botão `Voltar`.

Navegação:

```powerfx
Navigate(Screen2, ScreenTransition.Fade)
Navigate(Screen1, ScreenTransition.Fade)
```

### 9. Corrigir enum de botão

Erro encontrado:

```text
[Control 'btnHomeOpenDetails', Property 'Appearance'] O nome não é válido. 'ButtonCanvas' não é reconhecido.
```

Correção: remover `Appearance: =ButtonCanvas.Appearance.Primary` e manter propriedades mais universais do controle, como `BasePaletteColor`, `BorderRadius`, `Font`, `FontSize`, `FontWeight`, `Height`, `Text`, `Width`, `X`, `Y` e `OnSelect`.

### 10. Aplicar responsividade

Após a primeira versão visual, ajustamos as fórmulas para evitar layout fixo. O padrão recomendado para apps internos é usar dimensões relativas ao parent e, quando possível, calcular largura a partir da própria posição do controle.

Padrão simples:

```powerfx
X: =If(Parent.Width < 700, 24, 56)
Width: =Parent.Width - Self.X - If(Parent.Width < 700, 24, 56)
```

Padrão para cards centralizados:

```powerfx
Width: =If(Parent.Width < 700, Parent.Width - 40, Min(790, Parent.Width - 112))
X: =If(Parent.Width < 700, 20, Max(56, (Parent.Width - 790) / 2))
```

Padrão para empilhar no mobile e alinhar em linha no desktop:

```powerfx
Width: =If(Parent.Width < 700, lblHomeMainCard.Width - 64, 170)
X: =If(Parent.Width < 700, lblHomeMainCard.X + 32, lblHomeMetricOne.X + lblHomeMetricOne.Width + 22)
Y: =If(Parent.Width < 700, lblHomeMetricOne.Y + 96, lblHomeMetricOne.Y)
```

Padrão para botão responsivo:

```powerfx
Width: =If(Parent.Width < 700, lblHomeMainCard.Width - 64, 180)
X: =If(Parent.Width < 700, lblHomeMainCard.X + 32, lblHomeMainCard.X + lblHomeMainCard.Width - 212)
```

## Resultado Validado

O MCP compilou o app com sucesso:

```text
Validation PASSED
Files validated: 4
```

O app ficou com:

- tela inicial;
- tela de detalhes;
- botão de ida;
- botão de volta;
- layout responsivo básico para larguras menores;
- YAML compilando sem erros.

## Segurança do Entra: Security Defaults

Durante o teste, a autenticação do Canvas Authoring MCP pelo fluxo de código de dispositivo foi bloqueada pelo Microsoft Entra com erro semelhante a:

```text
Access has been blocked by security defaults.
```

No laboratório, a correção foi desativar os Security Defaults do tenant para permitir o teste do MCP.

### Caminho no Portal

Segundo a documentação da Microsoft, o caminho para configurar Security Defaults é:

```text
Microsoft Entra admin center
> Entra ID
> Overview
> Properties
> Manage security defaults
```

Para desativar:

```text
Security defaults: Disabled
Save
```

Referência oficial: https://learn.microsoft.com/en-us/entra/fundamentals/security-defaults

### Alerta de Governança

Desativar Security Defaults não deve ser tratado como configuração final de produção. A própria Microsoft marca essa opção como não recomendada quando não há políticas equivalentes.

Para ambiente corporativo, a recomendação é:

- usar isso apenas em laboratório ou tenant controlado;
- documentar quem alterou, quando e por quê;
- criar contas de emergência/break-glass antes de mexer em política de acesso;
- substituir Security Defaults por políticas de Conditional Access quando a organização tiver licença adequada;
- manter MFA obrigatório para administradores;
- revisar logs de entrada após o teste;
- reativar proteção equivalente antes de uso amplo.

Conditional Access é a alternativa corporativa para cenários que precisam de customização. Referência oficial: https://learn.microsoft.com/en-us/entra/identity/conditional-access/overview

## Boas Práticas para Agentes Internos

- Sempre chamar `sync_canvas` antes de editar.
- Sempre chamar `compile_canvas` depois de editar.
- Nunca editar com base em YAML desatualizado.
- Nunca gravar dados reais de tenant, ambiente, app, usuário, IP ou URL em arquivos do repo.
- Usar placeholders em documentação e exemplos.
- Preferir ambiente sandbox/dev.
- Não navegar automaticamente em `App.OnStart`.
- Nomear controles de forma única em todo o app.
- Para responsividade, evitar coordenadas fixas quando o controle precisa sobreviver a desktop, tablet e mobile.
- Usar `Parent.Width`, `Parent.Height`, `Self.X`, `Self.Y`, `Min`, `Max` e `If`.
- Compilar cedo e frequentemente.

## Checklist para Repetir o Lab

- [ ] PAC CLI instalado.
- [ ] `pac auth list` mostra perfil autenticado.
- [ ] Node.js instalado.
- [ ] .NET 10 instalado.
- [ ] `dnx` instalado.
- [ ] App Canvas importado em sandbox/dev.
- [ ] Power Apps Studio aberto.
- [ ] Coautoria ativada.
- [ ] Security Defaults ou Conditional Access permitem o fluxo necessário para o MCP.
- [ ] MCP conecta no app aberto.
- [ ] `sync_canvas` baixa os YAMLs.
- [ ] Agente altera os YAMLs.
- [ ] `compile_canvas` passa sem erros.
- [ ] Maker testa navegação e responsividade no Studio.
- [ ] Maker salva/publica o app quando aprovado.

## Modelo de Prompt para Agentes

```text
Você está editando um Power Apps Canvas App via Canvas Authoring MCP.

Regras:
- Sincronize o app com sync_canvas antes de ler/editar.
- Use somente a pasta local informada pelo operador.
- Não use tenant, app id, environment id ou e-mail real em arquivos versionados.
- Crie controles com nomes únicos no app inteiro.
- Faça layout responsivo usando Parent.Width, Self.X, Min, Max e If.
- Depois de editar, rode compile_canvas.
- Corrija todos os erros de validação antes de concluir.

Objetivo:
Criar duas telas responsivas:
- Home com resumo e botão de navegação.
- Detalhes com checklist e botão Voltar.
```

## Próximas Evoluções

- Criar componentes reutilizáveis para header, botões e cards.
- Adicionar tokens de design da empresa.
- Criar padrões para desktop, tablet e mobile.
- Conectar a uma lista SharePoint de teste.
- Criar fluxo Power Automate de aprovação.
- Adicionar validação de acessibilidade.
- Criar um plugin interno que encapsule este runbook como skill.
