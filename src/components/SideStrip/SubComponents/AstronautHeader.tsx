// Avatar styles live in SideStrip.css.

import avatarImg from "/angelo.webp";
import { cvProfile } from "../../Cv/data/profile";
import { useLocale } from "@/i18n/use-locale";
import { LOCALE_LANG } from "@/i18n/locale";

export const AstronautHeader = () => {
  const { locale, t } = useLocale();

  return (
    <div className="profile-header">
      {/* Avatar: circled photo + online ping */}
      <div className="avatar-wrapper">
        {/* Decorative rotating ring */}
        <div className="avatar-ring"></div>

        {/* Photo */}
        <div className="avatar-placeholder">
          <img
            src={avatarImg}
            alt={cvProfile.name}
            className="avatar-image"
            width="56"
            height="56"
            decoding="async"
          />
        </div>

        {/* Online indicator */}
        <span className="status-ping"></span>
      </div>

      {/* Name + role */}
      <div className="header-text-block">
        <h2 className="profile-name">{cvProfile.name.toLocaleUpperCase(LOCALE_LANG[locale])}</h2>
        <span className="profile-role">{t.profileHeader.role}</span>
      </div>
    </div>
  );
};
