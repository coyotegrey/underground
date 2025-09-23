export class UndergroundChatLog extends foundry.applications.sidebar.tabs.ChatLog {

  constructor(options) {
    super(options);
    this.setupHooks();
  }

  addChatListeners = async (app, html, data) => {
    html.querySelectorAll(".chat-difficulty-roll").forEach(element =>
      element.addEventListener("click", event => this.onRollDifficulty(event, data.message))
    );
  };

  setupHooks() {
    Hooks.on("renderChatMessageHTML", this.addChatListeners.bind());
  }

  close(options) {
    Hooks.off("renderChatMessageHTML", this.addChatListeners);
    super.close(options);
  }

  async onRollDifficulty(event, message) {
    event.stopPropagation();
    
    const dataset = event.target.dataset;
    const actor_id = dataset.id;
    const actor = game.actors.get(actor_id);
    console.log(actor_id);
    console.log(actor);
  }
}