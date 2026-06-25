import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { applyPageMeta, getPageMeta } from "../meta";
import { useTranslation } from "../Provider/TranslationProvider";

const siteUrl = import.meta.env.VITE_SITE_URL as string | undefined;

const PageMetaManager = () => {
  const { pathname } = useLocation();
  const { language } = useTranslation();

  useEffect(() => {
    applyPageMeta(getPageMeta(pathname, language), siteUrl);
  }, [pathname, language]);

  return null;
};

export default PageMetaManager;
