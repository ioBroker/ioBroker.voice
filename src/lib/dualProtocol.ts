import type { Server } from 'node:http';
import type { Socket } from 'node:net';
import { createServer as createTlsServer } from 'node:tls';

import type { EngineLogger } from './engine';

export interface TlsKeys {
    key: string;
    cert: string;
    ca?: string;
}

/** First byte of every TLS connection (record type "handshake"); a HTTP request begins with a letter */
const TLS_HANDSHAKE = 0x16;
/** A connection that sends nothing is closed after this time */
const FIRST_BYTE_TIMEOUT = 60_000;

/**
 * Lets a HTTP server accept HTTPS on the same port, too. The first byte of a connection tells which one it is.
 * So clients of the API keep their http:// address, and a browser gets the HTTPS that it wants for the microphone.
 *
 * @param server the HTTP server, before it listens
 * @param keys the certificate; throws if it cannot be used
 * @param log for problems of single connections
 * @returns closes all connections, also those `server.closeAllConnections()` does not know yet
 */
export function acceptHttpsToo(server: Server, keys: TlsKeys, log: EngineLogger): () => void {
    // The listener of node:http that reads the requests of a connection. It works with TLS sockets as well: node:https does the same
    const listeners = server.listeners('connection') as ((socket: Socket) => void)[];
    const onHttp = (socket: Socket): void => listeners.forEach(listener => listener.call(server, socket));
    server.removeAllListeners('connection');

    const tlsServer = createTlsServer({ ...keys, ALPNProtocols: ['http/1.1'] }, onHttp);
    // e.g. a browser that does not trust the certificate (yet)
    tlsServer.on('tlsClientError', (error, socket) => {
        log.debug(`TLS connection: ${error.message}`);
        socket.destroy();
    });

    const sockets = new Set<Socket>();
    server.on('connection', (socket: Socket) => {
        sockets.add(socket);
        socket.once('close', () => sockets.delete(socket));
        const onError = (error: Error): void => log.debug(`Connection: ${error.message}`);
        const onSilent = (): void => void socket.destroy();
        const onEnd = (): void => void socket.destroy();
        socket.on('error', onError);
        socket.setTimeout(FIRST_BYTE_TIMEOUT, onSilent);
        socket.once('end', onEnd);
        socket.once('data', (data: Buffer) => {
            socket.setTimeout(0, onSilent);
            socket.off('end', onEnd);
            socket.pause();
            socket.unshift(data);
            if (data[0] === TLS_HANDSHAKE) {
                tlsServer.emit('connection', socket);
            } else {
                socket.off('error', onError);
                onHttp(socket);
                socket.resume();
            }
        });
    });
    return () => {
        for (const socket of sockets) {
            socket.destroy();
        }
    };
}
