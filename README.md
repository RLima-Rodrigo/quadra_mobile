# GymCourt Mobile

App mobile (Android + iOS) do **gym_court_management**, feito em **React Native + Expo** (expo-router). Fala com o mesmo backend do site (tRPC via `Authorization: Bearer <token>`), recebe **push notifications** (Expo Push) e tem **atualização automática** (EAS Update / OTA).

## Como isso se conecta ao gym_court_management

- Mesmo backend Express + tRPC do site, sem servidor separado. O app usa o endpoint `/api/trpc/...` já existente.
- Autenticação por token: o backend (`gym_court_management/server/routers.ts`) ganhou dois procedures novos, **`auth.mobileLogin`** e **`auth.mobileRegister`**, que devolvem `{ user, token }` em vez de só um cookie — os procedures `auth.login`/`auth.register`/`auth.logout` originais do site **não foram alterados**. O middleware de autenticação (`server/_core/localAuth.ts`) agora aceita cookie **ou** `Authorization: Bearer`, o que for enviado.
- Notificações: toda vez que o backend chama `notifyAndPersist(...)` (nova reserva aprovada/rejeitada, aviso, etc.) ele agora também dispara um push via Expo, além do que já fazia (gravar no banco + Socket.IO). Isso usa uma tabela nova, `pushTokens` (migration `drizzle/0024_add_push_tokens.sql`, já aplicada no banco local).
- Os dois projetos continuam sendo **repositórios separados** (não é um monorepo) — de propósito, para o app mobile poder ser buildado na nuvem (EAS Build) sem depender de uma pasta irmã. Por isso os tipos usados aqui (`src/api/types.ts`) são declarados manualmente, espelhando o schema do backend, em vez de importar `AppRouter` diretamente.

## O que já funciona (v1)

- Login / cadastro
- Início: resumo (próxima reserva / pendências para membro; fila de aprovação para equipe)
- Quadras: lista + reserva (escolha de dia/horário, prévia de preço, confirmação)
- Reservas: minhas reservas + cancelar (membro) · fila de aprovação/rejeição (funcionário/admin)
- Notificações: lista, marcar como lida, **push notification** de verdade
- Mensalidade: histórico + assinar plano
- Minhas pendências
- Perfil + logout
- Atualização automática (OTA) via EAS Update — configurado, falta só uma conta Expo (veja abaixo)

## O que ainda está só no site (não implementado no mobile ainda)

PDV/estoque, gestão de funcionários (permissões por página), histórico de auditoria, eventos, horários de funcionamento, matrícula em aulas, pagamento dentro do app (Mercado Pago no site usa um componente React específico de navegador — no mobile isso precisa de uma decisão: WebView apontando pro checkout existente, ou SDK nativo do Mercado Pago). Dá pra ir adicionando essas telas seguindo o mesmo padrão dos arquivos em `src/api/endpoints.ts` + `src/hooks/useApi.ts` + uma tela em `app/`.

## Rodando localmente

### 1. Backend

```bash
cd ../gym_court_management
pnpm dev
```

Confirme que o MySQL local está de pé e que `.env` tem `DATABASE_URL` válido (a migration nova já foi aplicada).

### 2. Mobile

Crie um arquivo `.env` nesta pasta (`gym_court_mobile/.env`) apontando para o IP da sua máquina na rede local — **não** `localhost`, porque o celular físico (e o emulador Android) não enxergam `localhost` do computador:

```
EXPO_PUBLIC_API_URL=http://SEU_IP_LOCAL:3000
```

Para descobrir seu IP local no Windows: `ipconfig` (procure "Endereço IPv4"). Sem esse `.env`, o app tenta `10.0.2.2:3000` (padrão do emulador Android) ou `localhost:3000` (simulador iOS) — funciona só em emulador, não em celular físico.

```bash
npm start
```

Depois:
- **Celular físico**: instale o app **Expo Go** (Android/iOS) e escaneie o QR code — precisa estar na mesma rede Wi-Fi.
- **Emulador Android**: `npm run android` (precisa do Android Studio instalado).
- **Simulador iOS**: `npm run ios` (precisa de Mac + Xcode).

## O que eu preciso de você para publicar de verdade

1. **Identidade visual**: ícone do app (1024×1024), splash/ícone adaptativo Android, e confirmação do nome "GymCourt" (hoje é só um placeholder, peguei do `VITE_APP_TITLE` do site). Os arquivos ficam em `assets/`.
2. **Conta Expo/EAS** (gratuita para começar): `npx eas login`, depois `eas init` e `eas update:configure` — isso liga de vez a atualização automática (OTA) e os builds na nuvem. Sem isso o app funciona normalmente, só não recebe atualizações OTA nem builda fora da sua máquina.
3. **Conta Apple Developer** (US$99/ano) — só quando formos gerar o build de iOS pra TestFlight/App Store. Para testar no simulador iOS não precisa.
4. **Conta Google Play Console** (US$25 único) — só na hora de publicar na Play Store.
5. **Bundle identifiers**: usei `com.gymcourt.mobile` para Android (`package`) e iOS (`bundleIdentifier`) como placeholder em `app.json` — confirme se é esse mesmo ou se você já tem um domínio reverso preferido (ex: `com.suaempresa.gymcourt`).
6. **URL de produção do backend**: antes de gerar o build final, decidir o domínio/URL pública do `gym_court_management` (o `EXPO_PUBLIC_API_URL` de produção fica fixo dentro do build).
7. **Pagamento dentro do app**: decidir a estratégia (WebView vs SDK nativo do Mercado Pago) antes de eu implementar essa tela.

## Estrutura

```
app/                    rotas (expo-router)
  (auth)/                 welcome, login, register
  (app)/
    (tabs)/                Início, Quadras, Reservas, Notificações, Perfil
    court/[id].tsx          detalhe da quadra + reserva
    membership.tsx          mensalidade / planos
    pendencies.tsx          minhas pendências
src/
  api/                    tipos, cliente tRPC (Bearer token), endpoints por domínio
  auth/                   AuthContext (login/registro/logout/sessão)
  components/             design system (Button, Card, TextField, StatusBadge, ...)
  hooks/                  hooks de dados (react-query) + hook de atualização automática
  notifications/          registro de push token (Expo Notifications)
  theme/                  cores/tipografia/espaçamento (claro + escuro)
```
