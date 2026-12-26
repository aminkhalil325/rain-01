import { staticFile } from "remotion";

const style = document.createElement("style");
style.textContent = `
@font-face {
  font-family: 'Noto Sans Arabic';
  src: url('${staticFile("fonts/NotoSansArabic-Bold.ttf")}') format('truetype');
  font-weight: 700;
  font-style: normal;
}
`;
document.head.appendChild(style);
