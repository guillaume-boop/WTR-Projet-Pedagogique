import type { AppSocket } from "../types.js";

// Écoute un event qui attend un accusé de réception (ack).
// Le callback est toujours le dernier argument : sans lui, le client n'attend rien, on ignore.
export const onWithAck = <Response>(socket: AppSocket, event: string, handler: (data: unknown, reply: (response: Response) => void) => Promise<void> | void) => {
    socket.on(event, (...args: unknown[]) => {
        const reply = args.at(-1);
        if (typeof reply !== "function") return;
        void handler(args.length > 1 ? args[0] : undefined, reply as (response: Response) => void);
    });
};
