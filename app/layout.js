import "./style.css";
export const metadata = { title: "OpenChatHub · Prompt Library" };
export default function Layout({ children }) {
  return (
    <html lang="en-US">
      <body>{children}</body>
    </html>
  );
}
