import { action, KeyDownEvent, SingletonAction, WillAppearEvent } from "@elgato/streamdeck";
import { retroArchClient } from "../lib/retroarch-client";

@action({ UUID: "com.carefreebomb.retroarch-remote.pause-toggle" })
export class PauseToggle extends SingletonAction<PauseSettings> {
    override async onWillAppear(ev: WillAppearEvent<PauseSettings>): Promise<void> {
        const { settings } = ev.payload;
        retroArchClient.onStatusChange((status) => {
            ev.action.setTitle(status.paused ? "PAUSED" : "PLAYING");
        });
        return;
    }

    override async onKeyDown(ev: KeyDownEvent<PauseSettings>): Promise<void> {
        const { settings } = ev.payload;
        await retroArchClient.pauseToggle();
    }
}

/**
 * Settings for {@link PauseToggle}.
 */
type PauseSettings = {};
