# OpenChatHub

用 Next.js 和 SQLite 自建个人 Prompt 作品站。每个站点由一位创作者独立运营，读者可免费阅读、订阅会员或单篇买断。站点在 /feed 输出 JSON Feed 1.1，可用外部阅读器关注。没有中心账号、企业空间或托管分账。

## 运行

使用 Node.js 22.19+ 或 24 和持久磁盘。复制 .env.example 为 .env.local，填写独立的 ADMIN_PASSWORD。SITE_URL 必须与浏览器访问的源一致，不带尾部斜线。

    npm ci
    npm run build
    npm start

打开 http://localhost:3000，选择「登录 / 注册 → 创作者登录」。写入或导入对话，删除私人信息，选定价格并确认发布。读者使用单独注册的账号。EXAMPLES=off 可关闭演示内容，正式部署前请关闭。备份 data 目录并在站点前配置 HTTPS 和登录限速。单机单进程部署，暂不支持多节点和账号找回。

## 数据

- ChatGPT 数据导出 ZIP 或 conversations.json，沿 current_node 读取当前文字分支。
- Claude 导出 ZIP 或 conversations.json，按 chat_messages 顺序读取文字。
- Google Takeout 选择 Gemini Apps 活动，使用 MyActivity.json 或 MyActivity.html。活动按条展示，HTML 只取提问首段。也支持 AI Studio chunkedPrompt 和 contents JSON。
- 浏览器解析，单文件上限 100 MB。选择一篇后可编辑或删除消息。仅发布时上传选中内容。支持导出 Markdown 和本站 JSON，后者可再次导入。第三方平台不保证能回写历史记录。附件、非活动分支和工具状态不迁移。不同版本请先核对预览。

## 支付验证

按美元分设置 MONTHLY_CENTS。测试环境使用 Stripe 测试密钥和 PayPal Sandbox 客户端配置，PayPal 月订阅需提供同价、单一月周期、无开通费的计划 ID。没有配置时结算按钮停用。Stripe Checkout 和 PayPal 订单返回后由服务器查询交易，PayPal 买断在返回时捕获。读取时重新向供应商确认权限，查询失败暂锁。使用专门的测试账号检查付款、刷新、取消、退款和失败恢复。Stripe 订阅通过商户后台管理，PayPal 可在自动付款中取消。

当前是开发预览。尚未完成支付沙箱联调、Webhook 对账、自助账单管理、订阅退款及争议处理。关闭 PayPal 买断返回页可能导致未捕获，商户需核对订单。正式收款前需补足这些流程。不要混用测试和正式数据库。

## 测试

npm test 使用合成样本验证三个来源和 JSON 往返。浏览器冒烟测试要求已安装 Chrome，使用隔离的本地测试数据和下列临时测试配置，在另一个终端执行 node test/browser.js。

    SITE_URL=http://localhost:3179 DATA_DIR=data/qa ADMIN_PASSWORD=local-test-only npm start -- -H 127.0.0.1 -p 3179
