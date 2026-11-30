// Certifique-se de que o CSS abaixo esteja no arquivo correto (ex: SideStrip.css)

import avatarImg from '/angelo.webp';
import { cvProfile } from "../../Cv/data/profile";
import { useLocale } from "@/i18n/use-locale";
import { LOCALE_LANG } from "@/i18n/locale";

export const AstronautHeader = () => {
  const { locale, t } = useLocale();

  return (
    <div className="profile-header">

      {/* 1. O AVATAR (Centralizado e Compacto) */}
      <div className="avatar-wrapper">
        {/* Anel decorativo girando */}
        <div className="avatar-ring"></div>

        {/* A Foto ou Iniciais */}
        <div className="avatar-placeholder">
          <img
            src={avatarImg}
            alt={cvProfile.name}
            className="avatar-image"
            width="56"
            height="56"
            decoding="async"
          />
          {/* Fallback para quando não houver imagem */}
          {/* <span className="initials">MA</span> */}
        </div>

        {/* Indicador de Status Online */}
        <span className="status-ping"></span>
      </div>

      {/* 2. O BLOCO DE TEXTO (Nome + Função colados) */}
      <div className="header-text-block">
        <h2 className="profile-name">
          {cvProfile.name.toLocaleUpperCase(LOCALE_LANG[locale])}
        </h2>
        <span className="profile-role">{t.profileHeader.role}</span>
      </div>

    </div>
  );
};
