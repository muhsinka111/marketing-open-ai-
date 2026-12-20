import "@fontsource-variable/plus-jakarta-sans";
import "./style.css";
export const metadata = {
  title: "Maketor — Your AI Marketing Team",
  description:
    "Work with your marketing team, plan campaigns and review content.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
