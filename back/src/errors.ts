// Tous les messages d'erreur renvoyés au client, au même endroit.
export const ERRORS = {
    UNAUTHENTICATED: "Non connecté",
    BAD_CREDENTIALS: "Identifiants invalides",
    NOT_ADMIN: "Réservé à l'admin",
    ROOM_UNKNOWN: "Salon inconnu",
    EXCLUDED: "Vous êtes exclu de ce salon",
    GAME_STARTED: "Partie commencée : salon fermé aux nouveaux joueurs",
    NOT_IN_ROOM: "Vous n'êtes pas dans ce salon",
    LABEL_MISSING: "Intitulé manquant ou vide",
    TYPE_UNKNOWN: "Type de question inconnu",
    OPTIONS_INVALID: "Il faut entre 2 et 4 options non vides",
    DURATION_INVALID: "Durée entre 5 et 600 secondes",
    QUESTION_ALREADY_OPEN: "Une question est déjà ouverte dans ce salon",
    GAME_FINISHED: "Partie terminée",
    QUESTION_UNKNOWN: "Question inconnue",
    VOTE_CLOSED: "Vote fermé",
    VALUE_INVALID: "Réponse invalide pour ce type de question",
    ALREADY_VOTED: "Vous avez déjà voté",
    RECIPIENT_NOT_IN_ROOM: "Destinataire absent du salon",
    TEXT_EMPTY: "Message vide",
    NEWS_INVALID: "Actualité vide ou trop longue",
    VOTE_NOT_CLOSED: "Le vote n'est pas encore fermé",
    RESULT_ALREADY_PUBLISHED: "Résultat déjà publié",
    MEMBER_UNKNOWN: "Ce joueur n'est pas membre de ce salon",
    ALREADY_EXCLUDED: "Ce joueur est déjà exclu de ce salon",
    IMAGE_INVALID: "Image refusée : PNG, JPEG, GIF ou WebP, 1 Mo maximum",
    VOTE_IN_PROGRESS: "Vote en cours dans ce salon : attendez sa fermeture",
} as const;

export type ErrorCode = keyof typeof ERRORS;

// Refus à renvoyer dans un ack.
export const fail = (code: ErrorCode) => ({ ok: false, error: ERRORS[code] }) as const;

// Refus d'un middleware : arrive côté client dans connect_error (err.message).
export const connectionError = (code: ErrorCode) => new Error(ERRORS[code]);
