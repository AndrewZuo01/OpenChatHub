# OpenChatHub

[English](#english) · [Français](#français) · [Español](#español) · [简体中文](#简体中文)

## English

Publish a collection of AI conversations on your own domain. Readers can follow a discussion turn by turn, switch to **Prompts only**, and remix a prompt in the editor before exporting it. Each installation serves one creator and their readers.

[Browse the application source](https://github.com/AndrewZuo01/OpenChatHub/tree/codex/creator-hub)

### Export an open chat

[Download the Chrome or Edge extension](https://raw.githubusercontent.com/AndrewZuo01/OpenChatHub/codex/creator-hub/public/OpenChatHub.zip). Unzip it, enable Developer mode in the browser’s extensions page, and choose **Load unpacked**. Select the folder containing manifest.json. You can also load the extension directory in this repo.

Open a conversation in ChatGPT, Claude, or Gemini. Click the extension, then select a tab to save the loaded text as JSON. Drag the file into **Import**. Only the selected page is read. Scroll to load messages first. For missing text or older chats, use the provider’s official archive.

Use ↑ and ↓ to move a prompt together with its answers. Choose free, monthly, or one-time access. Click **Lock from here** to offer earlier turns for free. Locking in free mode selects membership. After moving or deleting a turn, set the preview again. Check the public count before publishing.

## Run locally

Use Node.js 22.19 or 24, npm, and a persistent disk for SQLite.

```sh
git clone --branch codex/creator-hub https://github.com/AndrewZuo01/OpenChatHub.git
cd OpenChatHub
npm ci
cp .env.example .env.local
```

Set a unique `ADMIN_PASSWORD` and your display name in `CREATOR`. Set `SITE_URL` to the exact browser origin without a trailing slash. The default is http://localhost:3000.

```sh
npm run build
npm start
```

Open the site and select **Sign in or sign up → Creator sign-in**. Choose **New prompt** or **Import**. Review each message, remove personal information, and choose free access, a monthly membership, or a one-time price. Titles and categories are public. Readers can create their own accounts.

## Languages

The interface starts in US English. Choose English (US), 简体中文, Español, or Français near the bottom of the sidebar. Your browser remembers your choice. Built-in examples change languages. Imported and published conversations keep their original wording.

Follow the site in a JSON Feed 1.1 reader at `/feed`. For localized examples, use `/feed?lang=zh-CN`, `/feed?lang=es`, or `/feed?lang=fr`. Paid entries expose metadata and any free preview you select.

## Import and export

| Source | Supported input |
| --- | --- |
| ChatGPT | Export ZIP or conversations.json, active branch only |
| Claude | Export ZIP or conversations.json in chat_messages order |
| Gemini | Google Takeout activity JSON or HTML, or AI Studio JSON with contents or chunkedPrompt |
| OpenChatHub | JSON exported from the reader or editor |

The browser parses files up to 100 MB each. Only the text you publish goes to the server. Takeout activity may contain prompts alone. HTML imports use the first segment of each activity. Attachments, inactive branches, and tool state are omitted. Check the preview before publishing.

Export Markdown for notes or OpenChatHub JSON to reimport on another instance. Third-party services may not support restoring conversations.

## Payments and hosting

Prices are in US dollars. Set MONTHLY_CENTS to 500 for a $5 monthly plan. Use Stripe test keys and PayPal sandbox credentials. For PayPal subscriptions, provide a matching monthly plan ID with a single billing cycle and no setup fee. Unconfigured payment methods stay disabled.

The server checks payment status with the provider on access. PayPal purchases require the buyer to return from checkout for capture. Provider errors can temporarily lock content. Manage Stripe subscriptions in the merchant dashboard and PayPal subscriptions through automatic payments.

This is a development preview. Before accepting live payments, test both providers in their sandboxes and complete webhook reconciliation, self-service billing, refund handling, and dispute handling. Use separate databases for testing and production.

Run a single process, back up the data directory, and configure HTTPS and login rate limits. Set EXAMPLES=off to remove sample posts. Account recovery and multi-node hosting are not available yet.

## Verification

Run `npm test` for importer and round-trip checks. For the browser smoke test, install Chrome, build the app, then run the following isolated test server locally.

```sh
SITE_URL=http://localhost:3179 DATA_DIR=data/qa ADMIN_PASSWORD=local-test-only npm start -- -H 127.0.0.1 -p 3179
```

In a second terminal run `node test/browser.js`.


## Français

OpenChatHub permet de publier des conversations sur votre propre site. Les lecteurs peuvent afficher uniquement les questions, les adapter et les exporter en Markdown ou en JSON. Choisissez **Français** dans la barre latérale. Les textes importés gardent leur langue d’origine.

**Installation.** Utilisez Node.js 22.19 ou 24 et un disque persistant pour SQLite. Suivez les commandes de [démarrage](#run-locally) sur la branche `codex/creator-hub`. Dans `.env.local`, définissez un mot de passe unique `ADMIN_PASSWORD`, votre nom `CREATOR` et l’adresse exacte `SITE_URL` sans barre finale. Après la compilation, lancez `npm start` et ouvrez **Connexion créateur**.

**Importer.** [Téléchargez l’extension](https://raw.githubusercontent.com/AndrewZuo01/OpenChatHub/codex/creator-hub/public/OpenChatHub.zip), décompressez-la et chargez le dossier contenant manifest.json en mode développeur dans Chrome ou Edge. Ouvrez ChatGPT, Claude ou Gemini. Cliquez sur l’extension puis sur la discussion. Déposez le JSON dans **Importer**. Seul le texte chargé est exporté. Si le début manque, utilisez l’archive officielle. La limite est de 100 Mo par fichier. Les pièces jointes sont exclues.

**Publier.** Les flèches déplacent la question et ses réponses. Sélectionnez un accès gratuit, un abonnement mensuel ou un achat unique. **Verrouiller dès ici** laisse les échanges précédents en accès libre. En mode gratuit, cette action active l’abonnement. Après un déplacement ou une suppression, réglez à nouveau l’aperçu. Vérifiez le titre, la catégorie et les extraits publics avant de publier. Le flux est disponible à `/feed?lang=fr`.

**Paiements.** Les prix sont en dollars américains. `MONTHLY_CENTS=500` correspond à 5 dollars par mois. Testez Stripe et PayPal en environnement de test avec un forfait PayPal mensuel au même prix. La gestion des remboursements, des litiges et des notifications de paiement reste à finaliser avant tout encaissement réel. Sauvegardez le dossier data et désactivez les exemples avec `EXAMPLES=off`.

## Español

OpenChatHub permite publicar conversaciones en tu propio sitio. Los lectores pueden ver solo las preguntas, adaptarlas y exportarlas en Markdown o JSON. Elige **Español** en la barra lateral. Las conversaciones importadas conservan su idioma original.

**Instalación.** Usa Node.js 22.19 o 24 y un disco persistente para SQLite. Sigue los [comandos de instalación](#run-locally) con la rama `codex/creator-hub`. En `.env.local`, define una contraseña única en `ADMIN_PASSWORD`, tu nombre en `CREATOR` y la dirección exacta en `SITE_URL` sin barra final. Compila, ejecuta `npm start` y elige **Acceso de creador**.

**Importar.** [Descarga la extensión](https://raw.githubusercontent.com/AndrewZuo01/OpenChatHub/codex/creator-hub/public/OpenChatHub.zip), descomprime el archivo y carga la carpeta que contiene manifest.json en el modo de desarrollador de Chrome o Edge. Abre ChatGPT, Claude o Gemini. Pulsa la extensión y elige la pestaña. Arrastra el JSON a **Importar**. Solo se guarda el texto cargado. Si faltan mensajes, usa el archivo oficial. El límite es de 100 MB por archivo. No se incluyen adjuntos.

**Publicar.** Usa las flechas para mover cada pregunta con sus respuestas. Elige acceso gratis, suscripción mensual o pago único. **Bloquear desde aquí** deja las preguntas anteriores abiertas. Si el chat era gratuito, se selecciona la suscripción. Después de mover o eliminar mensajes, vuelve a ajustar la vista previa. Revisa el título, la categoría y las partes públicas. El feed está en `/feed?lang=es`.

**Pagos.** Los precios se expresan en dólares estadounidenses. `MONTHLY_CENTS=500` equivale a 5 dólares al mes. Prueba Stripe y PayPal en sus entornos de prueba con un plan mensual de PayPal del mismo precio. Antes de aceptar pagos reales, completa la gestión de reembolsos, disputas y notificaciones de pago. Haz copias de seguridad del directorio data y desactiva los ejemplos con `EXAMPLES=off`.

## 简体中文

OpenChatHub 是一个可以自己部署的 AI 对话分享站。读者可以只看提问、改写提示词，或导出 Markdown 和 JSON。在侧栏底部选择简体中文，导入的原文会保留。

**安装。** 使用 Node.js 22.19 或 24，为 SQLite 准备持久化磁盘。按[启动命令](#run-locally)下载 `codex/creator-hub` 分支并安装依赖。在 `.env.local` 填写站长密码 `ADMIN_PASSWORD`、显示名 `CREATOR` 和访问地址 `SITE_URL`，地址末尾不加斜杠。构建后运行 `npm start`，在登录页选择「创作者登录」。

**导入。** [下载浏览器扩展](https://raw.githubusercontent.com/AndrewZuo01/OpenChatHub/codex/creator-hub/public/OpenChatHub.zip)并解压。在 Chrome 或 Edge 的扩展管理页打开开发者模式，选择「加载已解压的扩展程序」，选中包含 manifest.json 的目录。打开 ChatGPT、Claude 或 Gemini，点击扩展，从自动列出的标签页中选择一篇，下载 JSON 并拖进「导入」。扩展只读取选中页面已加载的文字。长对话如有缺失，请改用平台的官方导出文件。单文件上限 100 MB，不含附件。

**发布。** 用上下箭头移动整组问答。选择免费、会员月订阅或单篇买断。点击「从此处锁定」后，前面的问答可免费试读，当前及后续内容锁定。在免费模式使用此功能会切换为会员订阅。移动或删除消息后需重新指定试读范围。发布前核对公开提问数、标题、分类并移除隐私信息。中文订阅源为 `/feed?lang=zh-CN`。

**支付。** 价格使用美元，`MONTHLY_CENTS=500` 表示月费 5 美元。使用 Stripe 测试密钥和 PayPal 沙箱，PayPal 月订阅需配置同价计划。正式收款前仍需验证支付、补全退款、争议和支付通知对账。部署时备份 data 目录，设置 `EXAMPLES=off` 关闭演示内容。
