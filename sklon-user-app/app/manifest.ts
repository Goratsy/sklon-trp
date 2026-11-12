import type { MetadataRoute } from "next";

const APP_NAME = "Sklon";
const APP_DESCRIPTION =
  "Sklon — сервис для бронирования занятий с инструкторами зимних видов спорта.";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP_NAME,
    short_name: APP_NAME,
    description: APP_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#0F172A",
    theme_color: "#3721DD",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icons/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/icons/maskable-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Мои занятия",
        short_name: "Занятия",
        url: "/dashboard",
      },
      {
        name: "Чаты с инструкторами",
        short_name: "Чаты",
        url: "/chats",
      },
    ],
  };
}


