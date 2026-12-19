// Nom affiché dans la barre du haut et sur la page de connexion (titre de l'onglet : index.html).
export const APP_NAME = "Pronostics";

// Images du chat : mêmes règles que le back (back/src/socket/image.socket.ts), vérifiées avant l'envoi.
export const MAX_IMAGE_BYTES = 1_000_000;
export const IMAGE_TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp"];

// « En train d'écrire » : signal renvoyé au plus toutes les 2 s pendant la frappe ;
// sans nouveau signal après 3 s, l'indication disparaît chez les autres.
export const TYPING_SIGNAL_INTERVAL_MS = 2000;
export const TYPING_EXPIRY_MS = 3000;
