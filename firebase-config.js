/* Configuración de NOZ · Espacio de trabajo
   1) Pega aquí la configuración web de tu proyecto de Firebase (Consola de Firebase > Configuración del proyecto > Tus apps > Web).
   2) Escribe el Gmail del titular: solo esa cuenta puede crear el espacio. Los demás entran con el enlace de invitación.
   Mientras apiKey esté vacío, el sistema funciona en MODO DEMOSTRACIÓN (datos de ejemplo guardados solo en el navegador). */
window.NOZ_FIREBASE_CONFIG = {
  apiKey: "AIzaSyCic1S52QsDVS88T-eQDRUhxPLg7LYoj30",
  authDomain: "noz-arquitectos.firebaseapp.com",
  projectId: "noz-arquitectos",
  storageBucket: "noz-arquitectos.firebasestorage.app",
  messagingSenderId: "862406391135",
  appId: "1:862406391135:web:ee4e9f98506d99ed1cf2ea"
};
window.NOZ_TITULAR_EMAIL = "info@nozarquitectos.com";
window.NOZ_WORKSPACE_ID = "noz-arquitectos";
// Notificaciones al celular (enviador en Cloudflare). La clave pública puede ser pública.
window.NOZ_PUSH_URL = "https://noz-avisos.spring-flower-0c67.workers.dev/";
window.NOZ_VAPID_PUBLIC = "BLZ9j5YpexI6KwGIeyKBOLdcREkovsI-VX-L_LdaVbx4VgI1j1NVzT4tAmD7khRpcf0lOidnbcczhHBHHw1cfKA";
