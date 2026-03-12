import { event } from "archteturis";

export default event({
  name: "clientReady",
  once: true,

  run(client) {
    console.log(`Bot pronto como ${client.user?.tag}`);
  }
});