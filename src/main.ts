import { Plugin } from "obsidian";
import { registerCopyHandler } from "./copy-handler";

export default class InlineCodeCopyPlugin extends Plugin {
	async onload() {
		registerCopyHandler(this);
	}
}
