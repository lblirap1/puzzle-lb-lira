// src/components/AdBanner.tsx
import React, { useEffect } from "react";

const AdBanner = () => {
  useEffect(() => {
    try {
      // @ts-ignore
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {}
  }, []);

  return (
    <ins className="adsbygoogle"
      style={{ display: "block" }}
      data-ad-client="ca-pub-5274476150287936"
      data-ad-slot="6739014142"
      data-ad-format="auto"
      data-full-width-responsive="true"></ins>
  );
};

export default AdBanner;