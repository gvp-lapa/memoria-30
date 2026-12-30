# Memória 30 — Guia de Sincronização (Firebase + GitHub Pages)

Este guia configura seu **Memória 30** como um **aplicativo instalável (PWA)** no **tablet** e no **computador**, com sincronização automática gratuita pelo **Firebase** (plano Spark — sem cartão de crédito e **sem pausa por inatividade**).

---

## Parte 1 — Criar o banco gratuito no Firebase (~3 minutos)

1. Acesse [console.firebase.google.com](https://console.firebase.google.com/) e faça login com sua conta Google.
2. Clique em **Adicionar projeto** → dê o nome `memoria-30` → pode desativar o Google Analytics → **Criar projeto**.
3. **Ativar Login (E-mail e Senha):**
   - No menu esquerdo: **Criação → Authentication** → **Vamos começar**.
   - Em **Sign-in method**, clique em **E-mail/senha**, ative o primeiro botão (**E-mail/senha**) e clique em **Salvar**.
4. **Ativar Banco de Dados (Firestore):**
   - No menu esquerdo: **Criação → Firestore Database** → **Criar banco de dados**.
   - Escolha a região mais próxima (ex.: `southamerica-east1` — São Paulo) → **Avançar**.
   - Escolha **Iniciar no modo de produção** → **Criar**.
5. **Colar as Regras de Segurança (protege seus dados só para a sua conta):**
   - Dentro do **Firestore Database**, abra a aba **Regras** e substitua tudo por:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

   - Clique em **Publicar**.
6. **Copiar as chaves do app Web:**
   - Clique na engrenagem ⚙️ ao lado de *Visão geral do projeto* → **Configurações do projeto**.
   - Em **Seus aplicativos**, clique no ícone Web (`</>`).
   - Dê o apelido `Memoria 30 Web` → **Registrar app**.
   - Copie os valores do objeto `firebaseConfig` (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`) e cole no arquivo `firebase-config.js` desta pasta.

---

## Parte 2 — Publicar grátis no GitHub Pages (~2 minutos)

1. Crie um repositório no [github.com/new](https://github.com/new) (ex.: `memoria-30`).
   - *Obs.:* Para GitHub Pages no plano gratuito do GitHub, o repositório precisa ser **Public**. Não se preocupe: o código não contém sua senha, e os seus dados pessoais no Firestore ficam protegidos pelo seu login (Regras de Segurança acima).
   - *Dica extra de privacidade:* se quiser que o seu histórico pessoal nem apareça embutido no `storage.js` do repositório público, depois que fizer o primeiro login e sincronizar para a nuvem, avise que eu limpo o `EMBEDDED_BACKUP_STATE` de `storage.js` (já que tudo já estará seguro na sua conta do Firebase!).
2. Envie os arquivos desta pasta para o repositório (`index.html`, `styles.css`, `data.js`, `storage.js`, `firebase-config.js`, `sync.js`, `games.js`, `charts.js`, `app.js`, `manifest.json`, `sw.js` e a pasta `icons/`).
   - *Não precisa subir o `Memoria_30_tablet.html` antigo.*
3. No repositório no GitHub, vá em **Settings → Pages**:
   - Em **Build and deployment → Source**, selecione **Deploy from a branch**.
   - Selecione a branch `main` e a pasta `/ (root)` → **Save**.
4. Em ~1 minuto, seu aplicativo estará no ar em:
   `https://<seu-usuario>.github.io/memoria-30/`
5. **Autorizar domínio no Firebase (se necessário):**
   - No console do Firebase → **Authentication → Settings → Authorized domains** → clique em **Adicionar domínio** e coloque `<seu-usuario>.github.io`.

---

## Parte 3 — Instalar como Aplicativo no PC e no Tablet

### No Tablet (Android / Chrome ou Samsung Internet)
1. Abra o link `https://<seu-usuario>.github.io/memoria-30/` no Chrome.
2. Toque no botão **☁️ Entrar** no topo → entre com o mesmo e-mail e senha (ou toque em **📲 Instalar App** dentro do modal).
3. Também é possível instalar pelo menu `⋮` do navegador → **Adicionar à tela inicial / Instalar aplicativo**.

### No Tablet (iPad / Safari)
1. Abra o link no Safari.
2. Toque no botão **Compartilhar** (quadrado com seta para cima) → **Adicionar à Tela de Início**.

### No Computador (Windows / Chrome ou Edge)
1. Abra o link no Chrome ou Edge.
2. Clique no ícone de **Instalar aplicativo** na barra de endereços (ou em **☁️ Nuvem → 📲 Instalar App**).
3. Ele abre em janela própria, com ícone na área de trabalho/barra de tarefas e sincronizado em tempo real com o tablet!

---

## Como funciona no dia a dia (inclusive offline)

- **Online:** qualquer treino, novo pino `00–99` ou ajuste de configuração sincroniza automaticamente em poucos segundos entre tablet e computador.
- **Offline:** você pode treinar normalmente sem internet (o Service Worker mantém o app funcionando 100% offline). Quando o dispositivo voltar a ter internet, o **merge inteligente** soma os minutos treinados no tablet e no PC no mesmo dia, junta todas as rodadas sem duplicar e mantém sua ofensiva intacta.
