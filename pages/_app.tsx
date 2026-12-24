// Before globals.css on purpose: the engine ships the design tokens its
// primitives are written against, and this app overrides some of them.
import "@webdevmario/pack-play/styles.css";
import "@/styles/globals.css";
import type { AppProps } from "next/app";

import ErrorScreen from "@/components/layout/error-screen";
import Layout from "@/components/layout/layout";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <ErrorScreen>
      <Layout>
        <Component {...pageProps} />
      </Layout>
    </ErrorScreen>
  );
}
