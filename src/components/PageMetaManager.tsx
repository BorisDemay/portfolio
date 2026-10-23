import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { applyPageMeta, getPageMeta } from "../meta";
import { useTranslation } from "../Provider/TranslationProvider";

const siteUrl = import.meta.env.VITE_SITE_URL as string | undefined;

const PageMetaManager = () => {
  const { pathname } = useLocation();
  const { setPath } = useTranslation();

  useEffect(() => {
    setPath(pathname);
    applyPageMeta(getPageMeta(pathname), siteUrl);
  }, [pathname, setPath]);

  return null;
};

export default PageMetaManager;
