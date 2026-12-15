import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
  return (
    <Html>
      <Head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var c=document.cookie;if(c.indexOf('theoshift_app=1')!==-1)document.documentElement.classList.add('theoshift-app');if(c.indexOf('theoshift_app_menu=1')!==-1)document.documentElement.classList.add('theoshift-app','theoshift-app-menu')}catch(e){}",
          }}
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
