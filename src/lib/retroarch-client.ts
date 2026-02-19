import dgram from "dgram";
import streamDeck from "@elgato/streamdeck";
import { Util } from "./util";

export interface RAStatus {
    paused: boolean;
}

type StatusListener = (status: RAStatus) => void;

class RetroArchClient {
    private socket: dgram.Socket;
    private host: string;
    private port: number;
    private listeners: StatusListener[] = [];
    public lastStatus: RAStatus = { paused: false };

    constructor() {
        this.host = "127.0.0.1";
        this.port = 55355;
        this.socket = dgram.createSocket("udp4");
        this.socket.bind();
        this.socket.on("message", (message) => {
            this.handleResponse(message.toString());
        });
        this.getStatus();
    }

    private handleResponse(message: string) {
        streamDeck.logger.debug(`RetroArch response: ${message}`);
        if (message.startsWith("GET_STATUS")) {
            this.lastStatus.paused = message.includes("PAUSED");
            this.listeners.forEach(callback => callback(this.lastStatus));
        }
    }

    public onStatusChange(callback: StatusListener) {
        streamDeck.logger.debug("onStatusChange()");
        this.listeners.push(callback);
        if (this.lastStatus) {
            callback(this.lastStatus);
        }
    }

    public async sendCommand(command: string): Promise<void> {
        this.socket.send(command, this.port, this.host, (err) => {
            if (err) {
                streamDeck.logger.error(`Error sending: ${err}`);
            } else {
                streamDeck.logger.debug(`Command sent: ${command}`);
            }
        });
    }

    private async getStatus(): Promise<void> {
        streamDeck.logger.debug("getStatus()");
        await this.sendCommand("GET_STATUS");
    }

    public async pauseToggle(): Promise<void> {
        streamDeck.logger.debug("pauseToggle()");
        await this.sendCommand("PAUSE_TOGGLE");
        await Util.sleep(500);
        await this.getStatus();
    }
}

export const retroArchClient = new RetroArchClient();