import "./style.css";
export const metadata = { title: "OpenChatHub · 对话研习室" };
export default function Layout({ children }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
